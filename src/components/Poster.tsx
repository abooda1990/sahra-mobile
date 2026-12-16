import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

type Props = {
  name: string;
  sources: string[]; // the pictures to try, in order
  onPress?: () => void;
};

// Poster tries each picture in turn; when none loads it shows the name on a grey box
export default function Poster({ name, sources, onPress }: Props) {
  const [stage, setStage] = useState(0);
  const uri = sources.filter(Boolean)[stage];

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {uri ? (
        <Image
          source={uri}
          style={styles.image}
          contentFit="cover"
          transition={200}
          onError={() => setStage((s) => s + 1)}
        />
      ) : (
        <View style={[styles.image, styles.empty]}>
          <Text style={styles.name} numberOfLines={4}>
            {name}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: 110 },
  pressed: { opacity: 0.6 },
  image: { width: 110, height: 165, borderRadius: 6, backgroundColor: "#222" },
  empty: { alignItems: "center", justifyContent: "center", padding: 8 },
  name: { color: "#ccc", fontSize: 13, textAlign: "center" },
});