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
import { useFavorites } from "../context/FavoritesContext";
import Toast from "react-native-toast-message";
import FeedbackSection from "../components/FeedbackSection";

export default function DetailScreen({ route, navigation }) {
  const { artTool: initialArtTool, id } = route.params || {};
  const [artTool, setArtTool] = useState(initialArtTool || null);
  const [loading, setLoading] = useState(!initialArtTool && !!id);
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const liked = artTool ? isFavorite(artTool.id) : false;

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
    if (!artTool) return;
    if (liked) {
      removeFromFavorites(artTool.id);
      Toast.show({
        type: "info",
        text1: "Đã xóa khỏi danh sách yêu thích",
      });
    } else {
      addToFavorites(artTool);
      Toast.show({
        type: "success",
        text1: "Đã thêm vào danh sách yêu thích",
      });
    }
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
    <ScrollView
      contentContainerStyle={localStyles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Image Section */}
      <View style={localStyles.imageWrapper}>
        <Image source={{ uri: artTool.image }} style={localStyles.image} />

        {/* Favorite Button */}
        <TouchableOpacity
          style={localStyles.favoriteButton}
          onPress={toggleFavorite}
        >
          <MaterialIcons
            name={liked ? "favorite" : "favorite-border"}
            size={28}
            color={liked ? "#ff4444" : "#fff"}
          />
        </TouchableOpacity>

        {/* Limited Time Deal Badge */}
        {artTool.limitedTimeDeal > 0 && (
          <View style={localStyles.discountBadge}>
            <Text style={localStyles.discountText}>
              -{Math.round(artTool.limitedTimeDeal * 100)}%
            </Text>
          </View>
        )}
      </View>

      {/* Product Info Card */}
      <View style={localStyles.infoCard}>
        {/* Title & Brand */}
        <View style={{ marginBottom: 12 }}>
          <Text style={localStyles.title}>{artTool.artName}</Text>
          {artTool.brand && (
            <Text style={localStyles.brand}>{artTool.brand}</Text>
          )}
        </View>

        {/* Price Section */}
        <View style={localStyles.priceSection}>
          <Text style={localStyles.price}>${artTool.price}</Text>
          {artTool.limitedTimeDeal > 0 && (
            <View style={localStyles.saveBadge}>
              <Text style={localStyles.saveText}>Limited Offer</Text>
            </View>
          )}
        </View>

        {/* Divider */}
        <View style={localStyles.divider} />

        {/* Description */}
        <Text style={localStyles.sectionTitle}>Mô Tả</Text>
        <Text style={localStyles.description}>{artTool.description}</Text>
      </View>

      {/* Feedbacks Section */}
      <View style={{ paddingHorizontal: 12, marginTop: 8 }}>
        <FeedbackSection feedbacks={artTool.feedbacks || []} />
      </View>

      {/* Action Buttons */}
      <View style={localStyles.actionSection}>
        <Pressable
          style={localStyles.primaryButton}
          onPress={() =>
            Alert.alert("Thông Báo", "Chức năng giỏ hàng sẽ sớm được cập nhật")
          }
        >
          <MaterialIcons name="shopping-cart" size={20} color="#fff" />
          <Text style={localStyles.primaryButtonText}>Thêm Vào Giỏ</Text>
        </Pressable>

        <Pressable
          style={[
            localStyles.favoriteActionButton,
            liked && localStyles.favoriteActionButtonActive,
          ]}
          onPress={toggleFavorite}
        >
          <MaterialIcons
            name={liked ? "favorite" : "favorite-outline"}
            size={20}
            color={liked ? "#ff4444" : "#666"}
          />
          <Text
            style={[
              localStyles.favoriteActionText,
              liked && localStyles.favoriteActionTextActive,
            ]}
          >
            {liked ? "Đã Yêu Thích" : "Yêu Thích"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const localStyles = StyleSheet.create({
  container: {
    paddingBottom: 32,
    backgroundColor: "#f5f5f5",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },

  // Image Section
  imageWrapper: {
    position: "relative",
    width: "100%",
    aspectRatio: 1,
    backgroundColor: "#fff",
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  favoriteButton: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
    borderRadius: 50,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  discountBadge: {
    position: "absolute",
    top: 16,
    left: 16,
    backgroundColor: "#F07818",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    elevation: 4,
    shadowColor: "#F07818",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  discountText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  // Info Card
  infoCard: {
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginTop: -8,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    marginBottom: 4,
  },
  brand: {
    fontSize: 14,
    color: "#999",
    fontWeight: "500",
  },

  // Price Section
  priceSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  price: {
    fontSize: 28,
    fontWeight: "700",
    color: "#007AFF",
  },
  saveBadge: {
    backgroundColor: "#FFF3E0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  saveText: {
    color: "#F07818",
    fontWeight: "600",
    fontSize: 12,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: "#e0e0e0",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
    marginBottom: 8,
  },
  description: {
    color: "#555",
    lineHeight: 22,
    fontSize: 14,
  },

  // Action Section
  actionSection: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    gap: 12,
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    elevation: 2,
    shadowColor: "#007AFF",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  favoriteActionButton: {
    borderWidth: 2,
    borderColor: "#ddd",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#fff",
  },
  favoriteActionButtonActive: {
    borderColor: "#ff4444",
    backgroundColor: "#ffe0e0",
  },
  favoriteActionText: {
    color: "#666",
    fontWeight: "600",
    fontSize: 14,
  },
  favoriteActionTextActive: {
    color: "#ff4444",
  },
});
