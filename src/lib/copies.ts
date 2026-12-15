import { cleanTitle } from "./title";

// groupCopies puts together the copies of the same thing: the same cleaned title and year
// ("AR: Dark 2017", "DE - Dark 2017"). A copy with no year takes the year of the others when the
// title has only one. Each group is sorted by rank, the best (lowest) first; copies with the same
// rank keep the order of the list. apart marks things that are never grouped, each stays alone.
export function groupCopies<T>(
  list: T[],
  nameOf: (item: T) => string,
  rank: (item: T) => number,
  apart?: (item: T) => boolean,
): T[][] {
  const named = list.map((item) => {
    const { title, year } = cleanTitle(nameOf(item));
    return { item, key: title.toLowerCase(), year };
  });

  const years = new Map<string, Set<number>>();
  for (const { key, year } of named) {
    if (year > 0)
      years.set(key, (years.get(key) ?? new Set<number>()).add(year));
  }

  const groups = new Map<string, T[]>();
  named.forEach(({ item, key, year }, i) => {
    const known = years.get(key);
    const sure = year === 0 && known?.size === 1 ? [...known][0] : year;
    const group = apart?.(item) ? `apart|${i}` : `${key}|${sure}`;
    const list = groups.get(group);
    if (list) {
      list.push(item);
    } else {
      groups.set(group, [item]);
    }
  });
  const all = [...groups.values()];
  for (const group of all) group.sort((a, b) => rank(a) - rank(b));
  return all;
}
