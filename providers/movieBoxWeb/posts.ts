import { Post, PostPreview, ProviderContext } from "../types";
import { absoluteUrl, getProviderBaseUrl, parseNuxtData, posterUrl } from "./utils";

type SubjectPreview = {
  detailPath?: string;
  title?: string;
  coverUrl?: string;
  hasResource?: boolean;
  preview?: PostPreview;
};

type SubjectListResponse = {
  code?: number;
  message?: string;
  data?: {
    subjectList?: Array<{
      detailPath?: string;
      title?: string;
      cover?: { url?: string };
      hasResource?: boolean;
      trailer?: { videoAddress?: { url?: string } };
    }>;
  };
};

const pageSize = 18;
const requestHeaders = {
  Accept: "application/json",
  "x-client-info": JSON.stringify({ timezone: "Asia/Colombo" }),
  "x-source": "",
};

function trailerPreview(trailer: unknown): PostPreview | undefined {
  const url = (trailer as { videoAddress?: { url?: unknown } } | null)
    ?.videoAddress?.url;
  if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return;
  try {
    const parsed = new URL(url);
    if (!parsed.username && !parsed.password) return { url, type: "video" };
  } catch {
    // Some titles have incomplete trailer metadata.
  }
}

function collectSubjectPreviews(value: unknown): Map<string, SubjectPreview> {
  const subjects = new Map<string, SubjectPreview>();
  const visited = new Set<object>();

  function visit(current: unknown): void {
    if (!current || typeof current !== "object" || visited.has(current)) return;
    visited.add(current);

    if ("detailPath" in current && typeof current.detailPath === "string") {
      const cover = "cover" in current ? current.cover : undefined;
      subjects.set(current.detailPath, {
        preview: trailerPreview("trailer" in current ? current.trailer : undefined),
        title:
          "title" in current && typeof current.title === "string"
            ? current.title
            : undefined,
        coverUrl:
          cover &&
          typeof cover === "object" &&
          "url" in cover &&
          typeof cover.url === "string"
            ? cover.url
            : undefined,
        hasResource:
          "hasResource" in current && typeof current.hasResource === "boolean"
            ? current.hasResource
            : undefined,
      });
    }
    Object.values(current).forEach(visit);
  }

  visit(value);
  return subjects;
}

async function fetchPosts(
  path: string,
  signal: AbortSignal,
  providerContext: ProviderContext,
): Promise<Post[]> {
  const baseUrl = await getProviderBaseUrl();
  const response = await fetch(absoluteUrl(baseUrl, path), { signal });
  if (!response.ok) throw new Error(`MovieBox Web returned ${response.status}`);

  const html = await response.text();
  const $ = providerContext.cheerio.load(html);
  const subjects = collectSubjectPreviews(
    parseNuxtData(html, providerContext.cheerio),
  );
  const posts: Post[] = [];
  const seen = new Set<string>();

  $('a[href^="/moviesDetail/"]').each((_, element) => {
    const card = $(element);
    const href = card.attr("href") || "";
    if (!href.startsWith("/moviesDetail/") || seen.has(href)) return;
    const subject = subjects.get(href.replace("/moviesDetail/", ""));
    if (path === "/upcoming" && subject?.hasResource !== true) return;

    const image = card.find("img").first();
    const title =
      subject?.title?.trim() ||
      card.find("h2, h3").first().attr("title")?.trim() ||
      image.attr("alt")?.trim() ||
      card.find("h2, h3").first().text().trim() ||
      card
        .attr("title")
        ?.replace(/^go to /i, "")
        .replace(/ detail page$/i, "")
        .trim() ||
      "";
    if (!title) return;

    seen.add(href);
    posts.push({
      title,
      link: href,
      image:
        posterUrl(image.attr("data-src") || subject?.coverUrl || image.attr("src")),
      ...(subject?.preview && { preview: subject.preview }),
    });
  });
  return posts;
}

function mapSubjects(subjects: SubjectPreview[]): Post[] {
  return subjects
    .filter(
      (subject) =>
        Boolean(subject.detailPath && subject.title) &&
        subject.hasResource !== false,
    )
    .map((subject) => ({
      title: subject.title || "",
      link: `/moviesDetail/${subject.detailPath}`,
      image: posterUrl(subject.coverUrl),
      ...(subject.preview && { preview: subject.preview }),
    }));
}

/**
 * Build the query params for the trending BFF endpoint based on the
 * catalog filter. Supported filters:
 *   "/"                 → default trending
 *   "/newWeb/movie"     → tabId=ONEROOM_MOVIE
 *   "/newWeb/tv-series" → tabId=ONEROOM_TVSERIES
 *   "tab:<id>"          → tabId=<id>
 *   "ranking:<id>"      → rankingId=<id>
 */
function buildCatalogParams(filter: string, page: number): URLSearchParams {
  const params = new URLSearchParams({
    page: String(Math.max(1, page)),
    perPage: String(pageSize),
  });

  if (filter.startsWith("tab:")) {
    const tabId = filter.slice("tab:".length).trim();
    if (tabId) params.set("tabId", tabId);
  } else if (filter.startsWith("ranking:")) {
    const rankingId = filter.slice("ranking:".length).trim();
    if (rankingId) params.set("rankingId", rankingId);
  } else if (filter === "/newWeb/movie") {
    params.set("tabId", "ONEROOM_MOVIE");
  } else if (filter === "/newWeb/tv-series") {
    params.set("tabId", "ONEROOM_TVSERIES");
  }
  // "/" → no extra params (default trending)

  return params;
}

async function fetchCatalogPage(
  filter: string,
  page: number,
  signal: AbortSignal,
): Promise<Post[]> {
  const baseUrl = await getProviderBaseUrl();
  const params = buildCatalogParams(filter, page);

  const response = await fetch(
    absoluteUrl(
      baseUrl,
      `/wefeed-h5api-bff/subject/trending?${params.toString()}`,
    ),
    { headers: requestHeaders, signal },
  );
  if (!response.ok) throw new Error(`MovieBox Web returned ${response.status}`);

  const payload = (await response.json()) as SubjectListResponse;
  if (payload.code !== 0) {
    throw new Error(payload.message || "MovieBox Web catalog request failed");
  }
  return mapSubjects(
    (payload.data?.subjectList || []).map((subject) => ({
      detailPath: subject.detailPath,
      title: subject.title,
      coverUrl: subject.cover?.url,
      hasResource: subject.hasResource,
      preview: trailerPreview(subject.trailer),
    })),
  );
}

function isCatalogFilter(path: string): boolean {
  return (
    path === "/" ||
    path === "/newWeb/movie" ||
    path === "/newWeb/tv-series" ||
    path.startsWith("tab:") ||
    path.startsWith("ranking:")
  );
}

export const getPosts = async function ({
  filter,
  page,
  signal,
  providerContext,
}: {
  filter: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const path = filter || "/";
  if (isCatalogFilter(path)) {
    return fetchCatalogPage(path, page, signal);
  }
  if (page > 1) return [];
  return fetchPosts(path, signal, providerContext);
};

export const getSearchPosts = async function ({
  searchQuery,
  page,
  signal,
  providerContext,
}: {
  searchQuery: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  if (page > 1 || !searchQuery.trim()) return [];
  return fetchPosts(
    `/newWeb/searchResult?keyword=${encodeURIComponent(searchQuery.trim())}`,
    signal,
    providerContext,
  );
};
