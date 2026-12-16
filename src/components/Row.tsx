import type { ReactElement } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

type Props<T> = {
  title: string;
  items: T[];
  keyOf: (item: T) => string;
  render: (item: T) => ReactElement;
};

// Row is a title over a list that scrolls sideways. FlatList draws only the items near the
// screen, so a row of hundreds costs the same as a row of ten.
export default function Row<T>({ title, items, keyOf, render }: Props<T>) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        horizontal
        data={items}
        keyExtractor={keyOf}
        renderItem={({ item }) => render(item)}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        initialNumToRender={5}
        windowSize={3}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 20 },
  title: { color: "#fff", fontSize: 18, fontWeight: "700", marginHorizontal: 16, marginBottom: 8 },
  list: { paddingHorizontal: 16, gap: 8 },
});