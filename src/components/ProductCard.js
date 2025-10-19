import { View, StyleSheet, Pressable, Image, Text } from "react-native";
import RibbonLT from "./Ribbon";
import { MaterialIcons } from "@expo/vector-icons";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useFavorites } from "../context/FavoritesContext";
import Toast from "react-native-toast-message";
import { useEffect, useRef, useState, useMemo } from "react";

export default function ProductCard({
  item,
  onPress,
  onLongPress,
  selected,
  selectionMode, // NEW: truyền từ FavoritesScreen
  onSelect,
}) {
  const { addToFavorites, isFavorite, removeFromFavorites } = useFavorites();
  const [isFlash, setIsFlash] = useState(false);
  const timerRef = useRef(null);

  const liked = isFavorite(item.id);
  const displayLiked = liked || isFlash;
  const dealPct = Math.round((item?.limitedTimeDeal || 0) * 100);

  // Tính giá sau khi giảm
  const discountedPrice = useMemo(() => {
    if (dealPct > 0) {
      return (item.price * (1 - item.limitedTimeDeal)).toFixed(2);
    }
    return item.price;
  }, [item.price, item.limitedTimeDeal, dealPct]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const handleToggleFavorite = (e) => {
    e.stopPropagation();

    if (!liked) {
      addToFavorites(item);
      Toast.show({
        type: "success",
        text1: "Đã thêm vào danh sách yêu thích",
      });
      setIsFlash(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setIsFlash(false);
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      }, 1500);
    } else {
      removeFromFavorites(item.id);
      Toast.show({
        type: "info",
        text1: "Đã xóa khỏi danh sách yêu thích",
      });
    }
  };

  // handle card press: nếu đang ở selectionMode -> toggle select, ngược lại gọi onPress
  const handleCardPress = () => {
    if (selectionMode) {
      onSelect?.(item.id);
    } else {
      onPress?.();
    }
  };

  return (
    <Pressable
      onPress={handleCardPress}
      onLongPress={onLongPress}
      style={styles.container}
    >
      {/* checkbox khi ở chế độ chọn */}
      {selectionMode && (
        <Pressable
          onPress={() => onSelect?.(item.id)}
          style={styles.checkboxContainer}
        >
          <MaterialIcons
            name={selected ? "check-box" : "check-box-outline-blank"}
            size={24}
            color={selected ? "#2a9d8f" : "#666"}
          />
        </Pressable>
      )}

      {/* selection overlay (giữ cho backward compat nếu cần) */}
      {!selectionMode && selected && (
        <View style={styles.selectOverlay}>
          <MaterialIcons name="check-circle" size={24} color="#2a9d8f" />
        </View>
      )}

      <Pressable
        onPress={handleToggleFavorite}
        style={{
          position: "absolute",
          top: 6,
          right: 6,
          zIndex: 10,
          padding: 4,
        }}
      >
        <Ionicons
          name={displayLiked ? "heart-circle" : "heart-circle"}
          size={28}
          color={displayLiked ? "red" : "#666"}
        />
      </Pressable>
      <Image
        source={{ uri: item.image }}
        style={{ width: 100, height: 100, borderRadius: 8 }}
        resizeMode="cover"
      />
      <View style={{ marginLeft: selectionMode ? 44 : 12, flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: "#111" }}>
          {item.artName}
        </Text>
        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}
        >
          {dealPct > 0 ? (
            <>
              <Text
                style={{
                  opacity: 0.5,
                  marginTop: 4,
                  fontSize: 14,
                  textDecorationLine: "line-through",
                  marginRight: 8,
                }}
              >
                ${item.price}
              </Text>
              <Text
                style={{
                  opacity: 1,
                  marginTop: 4,
                  fontSize: 16,
                  fontWeight: "700",
                  color: "#007AFF",
                }}
              >
                ${discountedPrice}
              </Text>
            </>
          ) : (
            <Text style={{ opacity: 0.7, marginTop: 4, fontSize: 16 }}>
              ${item.price}
            </Text>
          )}
        </View>
      </View>
      {dealPct > 0 && (
        <RibbonLT
          label={`-${dealPct}%`}
          color="#F07818"
          bg="#fff"
          offsetX={-70}
          offsetY={14}
          width={180}
          height={30}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e2e2",
    marginVertical: 6,
    backgroundColor: "#fff",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
  },
  selectOverlay: {
    position: "absolute",
    left: 8,
    top: 8,
    zIndex: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 12,
    padding: 2,
  },
  checkboxContainer: {
    position: "absolute",
    left: 10,
    top: 12,
    zIndex: 25,
  },
});
