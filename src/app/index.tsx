import { use, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AccountContext, forgetAccount, useAccount } from "@/lib/account";
import { loadMovies, MovieCatalog } from "@/lib/movies";
import Row from "@/components/Row";
import Poster from "@/components/Poster";
import { posterUrl } from "@/lib/api";
import { router, Router } from "expo-router";

type Grouping = "genre" | "category";

export default function Home() {
  const account = useAccount();
  const { setAccount } = use(AccountContext);
  const [catalog, setCatalog] = useState<MovieCatalog | null>(null);
  const [error, setError] = useState("");
  const [grouping, setGrouping] = useState<Grouping>("genre");

  useEffect(() => {
    let ignore = false;
    loadMovies(account)
      .then((c) => {
        if (!ignore) setCatalog(c);
      })
      .catch((e) => {
        if (!ignore) setError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      ignore = true;
    };
  }, [account]);

  async function signOut() {
    await forgetAccount();
    setAccount(null);
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.logo}>Sahra </Text>
        <Pressable onPress={signOut}>
          <Text style={styles.link}>Sign out</Text>
        </Pressable>
      </View>

      {error !== "" ? (
        <Text style={styles.error}> {error} </Text>
      ) : catalog === null ? (
        <ActivityIndicator
          style={styles.loading}
          color="#e50914"
          size="large"
        />
      ) : (
        <FlatList
          key={grouping}
          data={
            grouping === "genre" && catalog.genreRows.length > 0
              ? catalog.genreRows
              : catalog.categoryRows
          }
          keyExtractor={(row) => row.key}
          initialNumToRender={4}
          ListHeaderComponent={
            catalog.genreRows.length > 0 ? (
              <View style={styles.tabs}>
                {(["genre", "category"] as const).map((g) => (
                  <Pressable
                    key={g}
                    onPress={() => setGrouping(g)}
                    style={[styles.tab, grouping === g && styles.tabOn]}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        grouping === g && styles.tabTextOn,
                      ]}
                    >
                      {g === "genre" ? "Genres" : "Categories"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : undefined
          }
           renderItem={({ item: row }) => (
            <Row
              title={row.title}
              items={row.movies.slice(0, 20)}
              keyOf={(m) => String(m.stream_id)}
              render={(m) => (
                <Poster name={m.name}
                 sources={[m.stream_icon, posterUrl(account, m.stream_id)]}
                 onPress={()=>
                  router.push({pathname: "/movie/[id]" , params:{id : String(m.stream_id)}})
                 }
                 />
              )}
            />
          )}
         
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  logo: { color: "#e50914", fontSize: 26, fontWeight: "800" },
  loading: { marginTop: 80 },
  link: { color: "#ccc", fontSize: 15 },
  error: { color: "#e87c03", margin: 16 },
  tabs: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#555",
  },
  tabOn: { backgroundColor: "#fff", borderColor: "#fff" },
  tabText: { color: "#888", fontSize: 14, fontWeight: "600" },
  tabTextOn: { color: "#000" },
});
