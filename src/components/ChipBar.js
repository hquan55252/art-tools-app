import { View, Text, StyleSheet, Pressable, FlatList } from "react-native";

export default function ChipBar({
  brands,
  selected = "All",
  onSelect = () => {},
}) {
  return (
    <View style={styles.container}>
      <FlatList
        data={brands}
        keyExtractor={(b) => b}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 6 }}
        renderItem={({ item: b }) => (
          <Pressable
            onPress={() => onSelect(b)}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 12,
              marginRight: 8,
              borderRadius: 999,
              backgroundColor: "#fff",
              borderColor: "#ddd",
              borderWidth: 1,
              borderColor: selected === b ? "#FF6A00" : "#ddd",
              backgroundColor: selected === b ? "#FFF3E8" : "#fff",
              cursor: "pointer",
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: selected === b ? "700" : "500",
                color: selected === b ? "#A4550A" : "#333",
              }}
            >
              {b}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
});
