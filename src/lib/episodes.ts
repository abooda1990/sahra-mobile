import type { Episode } from "./api";
import { episodeKey , finished , loadProgress } from "./progress";



// lastWatched is the episode the user watched most recently (undefined when none was started)
function lastWatched(list: Episode[]): Episode | undefined {
  const progress = loadProgress();
  let last: Episode | undefined;
  let lastAt = 0;
  for (const e of list) {
    const p = progress[episodeKey(e.id)];
    if (p && p.at > lastAt) {
      last = e;
      lastAt = p.at;
    }
  }
  return last;
}
// playableOf is every episode of every season in order, without the ones a browser can't play,
// so the next one after the last of a season is the first of the next season
export function playableOf(episodes: Record<string, Episode[]>): Episode[] {
  return Object.values(episodes)
    .flat()
    .filter((e) => e.info?.video?.codec_name !== "hevc");
}

// upNext is where the user goes on: the episode they stopped in, or the one after it when they
// finished it. undefined when nothing was started, or the very last episode was finished.
export function upNext(playable: Episode[]): Episode | undefined {
  const last = lastWatched(playable);
  if (!last) return undefined;
  const p = loadProgress()[episodeKey(last.id)];
  return p && finished(p) ? playable[playable.indexOf(last) + 1] : last;
}


