import { useAccount } from "@/lib/account";
import { getMovieInfo, MovieInfo } from "@/lib/api";
import { genreName } from "@/lib/genres";
import { loadMovies, MovieCatalog } from "@/lib/movies";
import { finished, loadProgress, Progress } from "@/lib/progress";
import { cleanTitle , language  } from "@/lib/title";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
  Text,
  Pressable,
} from "react-native";
import { Image } from "expo-image";

export default function MovieDetails() {
  const account = useAccount();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [catalog, setCatalog] = useState<MovieCatalog | null>(null);
  const [info, setInfo] = useState<MovieInfo["info"] | null>(null);
  const [saved, setSaved] = useState<Progress | undefined>();

  useEffect(() => {
    let ignore = false;
    loadMovies(account).then((c) => {
      if (!ignore) setCatalog(c);
    });
    return () => {
      ignore = true;
    };
  }, [account]);

  useEffect(() => {
    let ignore = false;
    setInfo(null);
    getMovieInfo(account, id)
      .then((r) => {
        if (!ignore) setInfo(r.info);
      })
      .catch(() => {
        if (!ignore) setInfo({});
      });
    return () => {
      ignore = true;
    };
  }, [account, id]);

  useFocusEffect(
    useCallback(() => {
      setSaved(loadProgress()[id]);
    }, [id]),
  );
  const movie = catalog?.byId.get(Number(id));
  if (!catalog || !movie) {
    return (
      <ActivityIndicator style={styles.loading} color="#e50914" size="large" />
    );
  }

  const copies = catalog.copiesOf.get(Number(id)) ?? [movie];
  const { title, year } = cleanTitle(movie.name);
   const genres = (catalog.genres[id] ?? [])
    .filter((g) => g > 0)
    .map((g) => genreName(g));
  const rating = Number(info?.rating);
  const meta = [
    year > 0 ? String(year) : "",
    genres.join(", "),
    info?.duration?.slice(0, 5) ?? "",
    rating > 0 ? `★ ${rating.toFixed(1)}` : "",
  ]
    .filter(Boolean)
    .join("  ·  ");
  const resume = saved !== undefined && !finished(saved);

    function play() {
    router.push({
      pathname: "/play",
      params: {
        id,
        ext: movie!.container_extension,
        duration: String(info?.duration_secs ?? 0),
      },
    });
  }


  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Image
        source={info?.backdrop_path?.[0] || movie.stream_icon}
        style={styles.backdrop}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        {meta !== "" && <Text style={styles.meta}>{meta}</Text>}
        <Pressable style={styles.play}  onPress={play}>
          <Text style={styles.playText}>
            {resume ? "▶  Resume" : "▶  Play"}
          </Text>

        </Pressable>
         {resume && (
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${(saved.time / saved.duration) * 100}%` }]} />
          </View>
        )}

        {info === null ? (
          <ActivityIndicator color="#888" />
        ) : (
          <>
            {info.plot ? <Text style={styles.plot}>{info.plot}</Text> : null}
            {info.cast ? <Text style={styles.small}>{info.cast}</Text> : null}
            {info.director ? (
              <Text style={styles.small}>Director: {info.director}</Text>
            ) : null}
          </>
        )}
        {copies.length > 1 && (
            <View style={styles.copies}>
            {copies.map((c)=>(
                <Pressable 
                key ={c.stream_id}
                onPress={() => router.setParams({ id: String(c.stream_id) })}
                 style={[styles.copy, c.stream_id === movie.stream_id && styles.copyOn]}
                >
                    <Text style={[styles.copyText, c.stream_id === movie.stream_id && styles.copyTextOn]}>
                  {(language(c.name) || "—") + " · " + c.container_extension}
                </Text>
                </Pressable>
            ))}
            </View>
        )}


      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: "#000" },
  screen: { flex: 1, backgroundColor: "#000" },
  content: { paddingTop: 90, paddingBottom: 40 },
  backdrop: { width: "100%", aspectRatio: 16 / 9, backgroundColor: "#111" },
  body: { padding: 16, gap: 12 },
  title: { color: "#fff", fontSize: 26, fontWeight: "800" },
  meta: { color: "#aaa", fontSize: 14 },
  play: { backgroundColor: "#fff", borderRadius: 6, paddingVertical: 12, alignItems: "center" },
playText: { color: "#000", fontSize: 17, fontWeight: "700" },
bar: { height: 3, backgroundColor: "#333", borderRadius: 2 },
barFill: { height: 3, backgroundColor: "#e50914", borderRadius: 2 },
  plot: { color: "#ddd", fontSize: 15, lineHeight: 22 },
  small: { color: "#999", fontSize: 13 },
  copies:{flexDirection : "row" , flexWrap : "wrap" , gap : 8},
  copy: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, borderWidth: 1, borderColor: "#555" },
  copyOn: { backgroundColor: "#fff", borderColor: "#fff" },
  copyText: { color: "#aaa", fontSize: 13 },
  copyTextOn: { color: "#000" },
});
