import "expo-sqlite/localStorage/install";
import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { Account } from "@/lib/api";
import { AccountContext, loadAccount } from "@/lib/account";

// RootLayout reads the saved account once, then shows the login screen or the app.
// Stack.Protected hides the screens whose guard is false, and moves the user away from them.
export default function RootLayout() {
  const [account, setAccount] = useState<Account | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadAccount().then((saved) => {
      setAccount(saved);
      setReady(true);
    });
  }, []);

  if (!ready) return null;

  return (
    <AccountContext value={{ account, setAccount }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#000" },
          headerTintColor: "#fff",
          contentStyle: { backgroundColor: "#000" },
        }}
      >
        <Stack.Protected guard={account !== null}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen 
          name="movie/[id]"
          options={{title: "" , headerTransparent: true, headerBackButtonDisplayMode:"minimal" }}
          />
          <Stack.Screen 
            name= "play"
            options={{title: "" , headerTransparent:true , headerBackButtonDisplayMode:"minimal"}}
          />
         
        </Stack.Protected>
        <Stack.Protected guard={account === null}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </AccountContext>
  );
}