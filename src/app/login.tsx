import { use, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { login } from "@/lib/api";
import { AccountContext, saveAccount } from "@/lib/account";

export default function Login() {
  const { setAccount } = use(AccountContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    const account = { username: username.trim(), password };
    setBusy(true);
    setError("");
    try {
      await login(account);
      await saveAccount(account);
      setAccount(account); // _layout now shows the app
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.logo}>Sahra</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor="#888"
        autoCapitalize="none"
        autoCorrect={false}
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={submit}
      />
      {error !== "" && <Text style={styles.error}>{error}</Text>}
      <Pressable
        style={[styles.button, busy && styles.busy]}
        onPress={submit}
        disabled={busy || username.trim() === "" || password === ""}
      >
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", padding: 24, gap: 12, backgroundColor: "#000" },
  logo: { color: "#e50914", fontSize: 40, fontWeight: "800", textAlign: "center", marginBottom: 24 },
  input: {
    backgroundColor: "#222",
    color: "#fff",
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  error: { color: "#e87c03" },
  button: { backgroundColor: "#e50914", borderRadius: 6, paddingVertical: 14, alignItems: "center" },
  busy: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});