import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Pressable,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { getArtTools } from "../api/api";

export default function DetailScreen({ route, navigation }) {
  const { artTool: initialArtTool, id } = route.params || {};
  const [artTool, setArtTool] = useState(initialArtTool || null);
  const [loading, setLoading] = useState(!initialArtTool && !!id);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    // If only id was provided, fetch item list and find the item
    if (!artTool && id) {
      let mounted = true;
      (async () => {
        try {
          const items = await getArtTools();
          if (!mounted) return;
          const found = items.find((x) => String(x.id) === String(id));
          if (found) setArtTool(found);
          else Alert.alert("Not found", "Item not found");
        } catch (err) {
          console.error("Failed to load item:", err);
          Alert.alert("Error", "Không tải được chi tiết sản phẩm");
        } finally {
          if (mounted) setLoading(false);
        }
      })();
      return () => (mounted = false);
    }
  }, [id, artTool]);

  const toggleFavorite = () => {
    setIsFavorite((v) => {
      const next = !v;
      Alert.alert(
        "Info",
        next ? "Added to favorites" : "Removed from favorites"
      );
      return next;
    });
  };

  if (loading) {
    return (
      <View style={localStyles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12 }}>Loading...</Text>
      </View>
    );
  }

  if (!artTool) {
    return (
      <View style={localStyles.center}>
        <Text>Không có dữ liệu sản phẩm.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={localStyles.container}>
      <View style={localStyles.card}>
        <Image source={{ uri: artTool.image }} style={localStyles.image} />

        <TouchableOpacity
          style={localStyles.favoriteButton}
          onPress={toggleFavorite}
        >
          <MaterialIcons
            name={isFavorite ? "favorite" : "favorite-border"}
            size={24}
            color={isFavorite ? "#ff4444" : "#666"}
          />
        </TouchableOpacity>

        <View style={localStyles.info}>
          <Text style={localStyles.title}>{artTool.artName}</Text>
          <Text style={localStyles.price}>${artTool.price}</Text>
          {artTool.brand ? (
            <Text style={localStyles.brand}>{artTool.brand}</Text>
          ) : null}
          {artTool.limitedTimeDeal > 0 ? (
            <View style={localStyles.dealBadge}>
              <Text style={localStyles.dealText}>
                {Math.round(artTool.limitedTimeDeal * 100)}% OFF
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={[localStyles.card, { marginTop: 12 }]}>
        <Text style={localStyles.sectionTitle}>Description</Text>
        <Text style={localStyles.description}>{artTool.description}</Text>
      </View>

      <View style={{ padding: 16 }}>
        <Pressable
          style={localStyles.primaryButton}
          onPress={() =>
            Alert.alert("Info", "Add to cart functionality would go here")
          }
        >
          <Text style={localStyles.primaryButtonText}>Add to Cart</Text>
        </Pressable>

        <Pressable style={localStyles.ghostButton} onPress={toggleFavorite}>
          <Text style={localStyles.ghostButtonText}>
            {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const localStyles = StyleSheet.create({
  container: {
    padding: 12,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: 8,
    marginBottom: 8,
  },
  favoriteButton: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#ffffffcc",
    padding: 6,
    borderRadius: 20,
  },
  info: {
    marginTop: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  price: {
    marginTop: 6,
    fontSize: 16,
    color: "#111",
    fontWeight: "600",
  },
  brand: {
    marginTop: 4,
    color: "#666",
  },
  dealBadge: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: "#F07818",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  dealText: {
    color: "#fff",
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  description: {
    color: "#333",
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  ghostButton: {
    borderWidth: 1,
    borderColor: "#007AFF",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  ghostButtonText: {
    color: "#007AFF",
    fontWeight: "600",
  },
});
