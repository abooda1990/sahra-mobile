export type Lang = "en" | "ar";

// the ids TMDB uses for movie and TV genres, plus ours: -1 sports and -2 plays (cmd/genres)
const names: Record<number, Record<Lang, string>> = {
  28: { en: "Action", ar: "أكشن" },
  12: { en: "Adventure", ar: "مغامرة" },
  16: { en: "Animation", ar: "رسوم متحركة" },
  35: { en: "Comedy", ar: "كوميديا" },
  80: { en: "Crime", ar: "جريمة" },
  99: { en: "Documentary", ar: "وثائقي" },
  18: { en: "Drama", ar: "دراما" },
  10751: { en: "Family", ar: "عائلي" },
  14: { en: "Fantasy", ar: "فانتازيا" },
  36: { en: "History", ar: "تاريخي" },
  27: { en: "Horror", ar: "رعب" },
  10402: { en: "Music", ar: "موسيقى" },
  9648: { en: "Mystery", ar: "غموض" },
  10749: { en: "Romance", ar: "رومانسي" },
  878: { en: "Science Fiction", ar: "خيال علمي" },
  10770: { en: "TV Movie", ar: "فيلم تلفزيوني" },
  53: { en: "Thriller", ar: "إثارة" },
  10752: { en: "War", ar: "حرب" },
  // TV only
  10759: { en: "Action & Adventure", ar: "حركة ومغامرة" },
  10762: { en: "Kids", ar: "أطفال" },
  10763: { en: "News", ar: "أخبار" },
  10764: { en: "Reality", ar: "واقع" },
  10765: { en: "Sci-Fi & Fantasy", ar: "خيال علمي وفانتازيا" },
  10766: { en: "Soap", ar: "أوبرا صابونية" },
  10767: { en: "Talk", ar: "حوار" },
  10768: { en: "War & Politics", ar: "حرب وسياسة" },
  37: { en: "Western", ar: "ويسترن" },
  [-1]: { en: "Sports", ar: "رياضة" },
  [-2]: { en: "Plays", ar: "مسرحيات" },
};

export function genreName(id: number, lang: Lang = "en"): string {
  return names[id]?.[lang] ?? (lang === "ar" ? "أخرى" : "Other");
}

// byName: every genre name we know, in English (lower case) and Arabic, -> its id
const byName = new Map<string, number>();
for (const [id, name] of Object.entries(names)) {
  byName.set(name.en.toLowerCase(), Number(id));
  byName.set(name.ar, Number(id));
}

// genreId finds the id of a genre the provider wrote as text ("Drama", "دراما", "ﺩﺭاﻣﺎ"), undefined
// when it is not one we know. NFKC turns Arabic presentation forms (ﺩﺭاﻣﺎ) into the usual letters.
export function genreId(name: string): number | undefined {
  return byName.get(name.normalize("NFKC").trim().toLowerCase());
}

// the rows that go at the bottom, in this order: sports, plays, then the movies with no genre
export const lastGenres = [-1, -2, 0];
