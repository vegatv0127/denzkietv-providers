import { EpisodeLink, ProviderContext } from "../types";
import { decodeLink, encodeLink } from "./utils";
import { throwProviderError } from "../providerErrors";

export const getEpisodes = async function ({
  url,
}: {
  url: string;
  providerContext: ProviderContext;
}): Promise<EpisodeLink[]> {
  try {
    const playback = decodeLink(url);
    const episodes: EpisodeLink[] = [];

    for (const season of playback.seasons || []) {
      const seasonNumber = season.se ?? 1;

      // Prefer the explicit episode list; fall back to a 1..max range.
      const maxEpFromRes = season.resolutions?.length
        ? Math.max(0, ...season.resolutions.map((r) => r.epNum || 0))
        : 0;

      const availableEpisodes = Array.from(
        new Set(
          season.allEp
            ? season.allEp
                .split(",")
                .map((value) => Number(value))
                .filter((episode) => Number.isInteger(episode) && episode > 0)
            : Array.from(
                {
                  length:
                    maxEpFromRes > 0
                      ? Math.min(season.maxEp || maxEpFromRes, maxEpFromRes)
                      : season.maxEp || 0,
                },
                (_, index) => index + 1,
              ),
        ),
      ).sort((a, b) => a - b);

      for (const episode of availableEpisodes) {
        // `epNum` is the first episode covered by this track, so a track
        // with epNum <= episode serves that episode. (Same interpretation
        // as buildPlaybackLink in meta.ts.)
        const resolution = season.resolutions
          ?.filter((item) => (item.epNum || 0) >= episode)
          .sort((a, b) => (b.resolution || 0) - (a.resolution || 0))[0]
          ?.resolution;

        if (season.resolutions?.length && !resolution) {
          continue;
        }

        episodes.push({
          title: `S${String(seasonNumber).padStart(2, "0")} E${String(episode).padStart(2, "0")}`,
          link: encodeLink({
            ...playback,
            seasons: undefined,
            season: seasonNumber,
            episode,
            resolution,
          }),
        });
      }
    }
    return episodes;
  } catch (error) {
    throwProviderError("MovieBox Web", "episodes", error);
  }
};
