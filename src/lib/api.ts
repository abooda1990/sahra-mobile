// api.ts is everything the app asks our server.

// base is our server, from .env (EXPO_PUBLIC_API_URL). Expo puts it in the app when it builds,
// so it must be read exactly as process.env.EXPO_PUBLIC_API_URL.
const base = process.env.EXPO_PUBLIC_API_URL ?? "";

/* ==========================================================================
   Account
   ========================================================================== */

export type Account = { username: string; password: string };

type LoginAnswer = {
  user_info?: { auth: number };
  error?: { message: string };
};

// login asks the server whether the account is valid (player_api.php with no action)
export async function login(account: Account): Promise<void> {
  const data = await request<LoginAnswer>(account, {}, "the account");
  if (data.user_info?.auth !== 1) {
    throw new Error(data.error?.message ?? "Login failed");
  }
}

/* ==========================================================================
   Requests
   ========================================================================== */

// queryOf turns {a: "1", b: "x y"} into "a=1&b=x%20y"
function queryOf(params: Record<string, string>): string {
  return Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
}

// request asks the server with the account and params. what names the thing in the error,
// "Could not load the movie (502)".
async function request<T>(
  account: Account,
  params: Record<string, string>,
  what: string,
): Promise<T> {
  const res = await fetch(`${base}/player_api.php?${queryOf({ ...account, ...params })}`);
  if (!res.ok) {
    throw new Error(`Could not load ${what} (${res.status})`);
  }
  return res.json();
}

// list asks for one of the provider's full lists (movies, series, categories)
function list<T>(account: Account, action: string): Promise<T[]> {
  return request<T[]>(account, { action }, action);
}

// byId asks our server for a file it may not have (genres): {} when it is missing or fails,
// so the app still works without it
async function byId<T>(account: Account, path: string): Promise<Record<string, T>> {
  try {
    const res = await fetch(`${base}${path}?${queryOf(account)}`);
    return res.ok ? await res.json() : {};
  } catch {
    return {};
  }
}

export type Category = {
  category_id: string;
  category_name: string;
};

/* ==========================================================================
   Movies
   ========================================================================== */

export type Movie = {
  stream_id: number;
  name: string;
  stream_icon: string;
  container_extension: string;
  category_id: string;
  added: string; // seconds since 1970, as text
};

export type MovieInfo = {
  info: {
    plot?: string;
    cast?: string;
    director?: string;
    duration?: string; // "01:52:10"
    duration_secs?: number;
    year?: string;
    rating?: number | string;
    backdrop_path?: string[];
    video?: { codec_name: string };
    youtube_trailer?: string;
  };
};

export function getMovies(account: Account): Promise<Movie[]> {
  return list<Movie>(account, "get_vod_streams");
}

export function getCategories(account: Account): Promise<Category[]> {
  return list<Category>(account, "get_vod_categories");
}

export function getMovieInfo(account: Account, id: number | string): Promise<MovieInfo> {
  return request<MovieInfo>(account, { action: "get_vod_info", vod_id: String(id) }, "the movie");
}

// Genres maps a movie's stream_id to its TMDB genre ids: {"57641": [35, 18]}
export type Genres = Record<string, number[]>;

// getGenres gives {} when the server has no genres, so the app falls back to the categories
export function getGenres(account: Account): Promise<Genres> {
  return byId<number[]>(account, "/web/genres");
}

// posterUrl asks our server for the movie's TMDB poster (it redirects to the image, or 404)
export function posterUrl(account: Account, id: number): string {
  return `${base}/web/poster/${id}?${queryOf(account)}`;
}

/* ==========================================================================
   Series
   ========================================================================== */

export type Series = {
  series_id: number;
  name: string;
  cover: string;
  category_id: string;
  rating: string;
  last_modified: string; // seconds since 1970
  plot?: string;
  cast?: string;
  genre?: string; // "Crime, Drama"
  releaseDate?: string; // "2020-03-23"
  backdrop_path?: string[];
  youtube_trailer?: string;
};

export type Episode = {
  id: string;
  episode_num: number;
  title?: string;
  season: number;
  container_extension: string;
  info?: { duration_secs?: number; video?: { codec_name: string } };
};

// SeriesInfo is one series' details and episodes, by season number: {"1": [e1, e2], "2": [...]}.
// The provider's own seasons list is often empty, so the app reads only the episodes.
export type SeriesInfo = {
  info?: { backdrop_path?: string[]; youtube_trailer?: string; plot?: string };
  episodes: Record<string, Episode[]>;
};

// SeriesGenres maps a series' id to its TMDB TV genres and first year: {"11903": {"genres": [18], "year": 2026}}
export type SeriesGenres = Record<string, { genres: number[]; year?: number }>;

export function getSeries(account: Account): Promise<Series[]> {
  return list<Series>(account, "get_series");
}

export function getSeriesCategories(account: Account): Promise<Category[]> {
  return list<Category>(account, "get_series_categories");
}

export function getSeriesInfo(account: Account, id: number | string): Promise<SeriesInfo> {
  return request<SeriesInfo>(account, { action: "get_series_info", series_id: String(id) }, "the series");
}

export function getSeriesGenres(account: Account): Promise<SeriesGenres> {
  return byId(account, "/web/series-genres");
}

/* ==========================================================================
   Links to play
   ========================================================================== */

// vodUrl gives the link to play a movie or an episode. An mp4 is played as is (the player seeks
// in it). Anything else goes through ffmpeg as HLS, starting at `start` seconds: both phone
// players (AVPlayer on iPhone, ExoPlayer on Android) play HLS.
function vodUrl(
  account: Account,
  kind: "movie" | "series",
  id: number | string,
  ext: string,
  start: number,
): string {
  const user = encodeURIComponent(account.username);
  const pass = encodeURIComponent(account.password);
  if (ext === "mp4") {
    return `${base}/${kind}/${user}/${pass}/${id}.mp4`;
  }
  return `${base}/web/hls/${kind}/${user}/${pass}/${id}.${ext}/${Math.floor(start)}/index.m3u8`;
}

export function movieUrl(account: Account, id: number | string, ext: string, start = 0): string {
  return vodUrl(account, "movie", id, ext, start);
}

export function episodeUrl(account: Account, episode: Episode, start = 0): string {
  return vodUrl(account, "series", episode.id, episode.container_extension, start);
}