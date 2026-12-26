import {
  getCategories,
  getGenres,
  getMovies,
  type Account,
  type Category,
  type Genres,
  type Movie,
} from "./api";
import { groupCopies } from "./copies";
import { genreName, lastGenres } from "./genres";
import { language } from "./title";

export type MovieRow = { key: string; title: string; movies: Movie[] };

//MovieCatalog is everything the screens need from Movie list
export type MovieCatalog = {
  byId: Map<number, Movie>;
  copiesOf: Map<number, Movie[]>;
  genreRows: MovieRow[];
  categoryRows: MovieRow[];
  genres : Genres;
};

//isMatch : a football match is never grouped, tow matches can share a name
function isMatch(m: Movie, genres: Genres): boolean {
  return genres[String(m.stream_id)]?.includes(-1) ?? false;
}

//rank : the copy to show is the lowest : Arabic first, then mp4
function rank(m: Movie): number {
  return (
    (language(m.name) === "AR" ? 0 : 2) +
    (m.container_extension === "mp4" ? 0 : 1)
  );
}

function groupBy<K>(list: Movie[], keyOf: (m: Movie) => K): Map<K, Movie[]> {
  const groups = new Map<K, Movie[]>();
  for (const m of list) {
    const key = keyOf(m);
    const group = groups.get(key);
    if (group) group.push(m);
    else groups.set(key, [m]);
  }
  return groups;
}

// genreRows: one row per genre, the biggest first and the special ones last. Empty when the
// server has no genres file, so the screen shows the categories only.
function genreRows(unique: Movie[], genres: Genres): MovieRow[] {
  if (Object.keys(genres).length === 0) return [];
  return [...groupBy(unique, (m) => genres[String(m.stream_id)]?.[0] ?? 0)]
    .sort(([a, listA], [b, listB]) => {
      const lastA = lastGenres.indexOf(a);
      const lastB = lastGenres.indexOf(b);
      if (lastA !== lastB) return lastA - lastB;
      return listB.length - listA.length;
    })
    .map(([id, movies]) => ({ key: `g${id}`, title: genreName(id), movies }));
}

// categoryRows: one row per provider category, in the provider's order, without the empty ones
function categoryRows(unique : Movie[] , categories : Category[]) : MovieRow[]{
    const group = groupBy(unique , (m)=> m.category_id);
    return categories.flatMap((c)=>{
        const movies = group.get(c.category_id);
        return movies ? [{key : `c${c.category_id}` , title: c.category_name , movies}] : [];
    })
}


function buildCatalog(movies : Movie[] , categories : Category[] , genres : Genres ) : MovieCatalog{
    const newest = [...movies].sort((a, b) => Number(b.added) - Number(a.added));
    const copies = groupCopies(newest , (m)=> m.name , rank ,(m)=>isMatch(m , genres));
    const copiesOf = new Map<number , Movie[]>();
    for(const group of copies){
        for(const m of group) copiesOf.set(m.stream_id , group)
    }
      const unique = copies.flatMap((group) => group.slice(0, 1));
    return{
        byId: new Map(movies.map((m)=> [m.stream_id, m])),
        copiesOf,
        genreRows : genreRows(unique ,genres),
        categoryRows :categoryRows(unique , categories),
        genres : genres
    };

}


// cached: the catalog is asked for once per account and shared by every screen
let cached: { user: string; catalog: Promise<MovieCatalog> } | null = null;

export function loadMovies(account: Account): Promise<MovieCatalog> {
  if (cached?.user !== account.username) {
    const catalog = Promise.all([
      getMovies(account),
      getCategories(account),
      getGenres(account),
    ]).then(([m, c, g]) => buildCatalog(m, c, g));
    catalog.catch(() => {
      cached = null; // a failed load is asked again next time
    });
    cached = { user: account.username, catalog };
  }
  return cached.catalog;
}