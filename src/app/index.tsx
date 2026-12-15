import { use } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AccountContext, forgetAccount, useAccount } from "@/lib/account";

export default function Home() {
  const account = useAccount();
  const { setAccount } = use(AccountContext);

  async function signOut() {
    await forgetAccount();
    setAccount(null);
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.text}>Signed in as {account.username}</Text>
      <Pressable onPress={signOut}>
        <Text style={styles.link}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  text: { color: "#fff", fontSize: 18 },
  link: { color: "#e50914", fontSize: 16 },
});