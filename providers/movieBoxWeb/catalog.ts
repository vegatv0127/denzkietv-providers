// catalog.ts
export type CatalogFilter = `tab:${string}` | `ranking:${string}` | `/${string}`;

export interface CatalogItem {
  title: string;
  filter: CatalogFilter;
}

export const catalog: CatalogItem[] = [
  // Main Tabs (verified tabIds)
  { title: "Trending", filter: "/" },
  { title: "Movies", filter: "/newWeb/movie" },
  { title: "TV Series", filter: "/newWeb/tv-series" },
  { title: "Anime", filter: "tab:8" },
  { title: "Animation", filter: "tab:ONEROOM_ANIMATION" },
  { title: "Midnight", filter: "tab:ONEROOM_MIDNIGHT" },
  { title: "Short TV (Patok na ShortTV)", filter: "ranking:15842444822598200" },
  { title: "Tagalog Dubbed", filter: "ranking:5897910511584297592" },
  { title: "Coming Soon", filter: "/upcoming" },

  // Trending / Home Categories
  { title: "Trending Drama 📺", filter: "ranking:3736677453499090080" },
  { title: "Trending Movie", filter: "ranking:4007245354319105208" },
  { title: "Into Animeverse 🌟", filter: "ranking:8617025562613270856" },
  { title: "K-Drama: New Release", filter: "ranking:4380734070238626200" },
  { title: "Recently Added", filter: "ranking:4019055174353407000" },
  { title: "Trending Filipino Drama", filter: "ranking:8449223314756747760" },
  { title: "Trending Western", filter: "ranking:1469286917119311888" },
  { title: "Trending C-Drama", filter: "ranking:8624142774394406504" },
  { title: "Thai-Drama", filter: "ranking:1164329479448281992" },
  { title: "Trending India", filter: "ranking:5228078672430649576" },
  { title: "Popular BL Series", filter: "ranking:8892055635953697752" },
  { title: "Trending English Dub", filter: "ranking:7429162581350663344" },
  { title: "Animated Film", filter: "ranking:7132534597631837112" },
  { title: "Midnight Horror 💀", filter: "ranking:2492550497295548640" },
  { title: "Girls' Love", filter: "ranking:4902045955865954704" },
  { title: "Monster & Titan ⚡", filter: "ranking:1653005382303864120" },
  { title: "Western TV - All Time Favorites", filter: "ranking:6159907949583500480" },
  { title: "Western TV", filter: "ranking:5307082080063488480" },
  { title: "Cyberpunk World 🎮", filter: "ranking:3766111568753312664" },

  // Movie Tab Categories
  { title: "Trending Filipino Movies", filter: "ranking:606779077307122552" },
  { title: "More Asian Movies", filter: "ranking:4230655749032234008" },
  { title: "Hollywood", filter: "ranking:997144265920760504" },
  { title: "Dark Comedy 👻", filter: "ranking:1959474794492056848" },
  { title: "Top 200 All Time Box Office", filter: "ranking:8049887023940913872" },
  { title: "Action & Crime 👊", filter: "ranking:2304156343881684552" },
  { title: "2026 Oscars Winners 🏆", filter: "ranking:8631229833357447544" },
  { title: "Sea Adventure 🌊", filter: "ranking:6708972608207443352" },
  { title: "100% LOVE 💗", filter: "ranking:7189161367923229824" },
  { title: "Midnight Desire", filter: "ranking:8170622407217234072" },
  { title: "Chinese Action 💥", filter: "ranking:7733858236470120480" },
  { title: "Based on a True Crime 🕵️", filter: "ranking:6228862841530074856" },
  { title: "Forbidden Sex & Love ❤️‍🔥", filter: "ranking:5360200998629917928" },
  { title: "Fantasy World ✨", filter: "ranking:3979392560124117264" },
  { title: "Zombies Attacking 🧟", filter: "ranking:6758252092299051216" },
  { title: "Epic Fantasy 👑", filter: "ranking:6959615142129027056" },
  { title: "The End of The World 🏜️", filter: "ranking:6657093569926808248" },
];

export const genres: CatalogItem[] = [];
