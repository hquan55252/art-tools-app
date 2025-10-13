import { View, StyleSheet, Pressable, Image, Text } from "react-native";
import RibbonLT from "./Ribbon";
import { MaterialIcons } from "@expo/vector-icons";
import { useFavorites } from "../context/FavoritesContext";
import Toast from "react-native-toast-message";
import { useEffect, useState } from "react";

export default function ProductCard({ item, onPress }) {
  const { addToFavorites, isFavorite } = useFavorites();
  const [isFlash, setIsFlash] = useState(false);

  const liked = isFavorite(item.id);
  const dealPct = Math.round((item?.limitedTimeDeal || 0) * 100);

  const handleToggleFavorite = (e) => {
    e.stopPropagation();

    if (!liked) {
      addToFavorites(item);
      Toast.show({
        type: "success",
        text1: "Đã thêm vào danh sách yêu thích",
      });
      setIsFlash(true);
    } else {
      Toast.show({
        type: "info",
        text1: "Sản phẩm này đã có trong danh sách yêu thích",
      });
      return;
    }
  };

  useEffect(() => {
    if (isFlash) {
      const timer = setTimeout(() => {
        setIsFlash(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isFlash]);

  return (
    <Pressable onPress={onPress} style={styles.container}>
      <Pressable
        onPress={handleToggleFavorite}
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          zIndex: 10,
          padding: 4,
        }}
      >
        <MaterialIcons
          name={isFlash ? "favorite" : "favorite-border"}
          size={24}
          color={isFlash ? "red" : "#666"}
        />
      </Pressable>
      <Image
        source={{ uri: item.image }}
        style={{ width: 100, height: 100, borderRadius: 8 }}
        resizeMode="cover"
      />
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: "600", color: "#111" }}>
          {item.artName}
        </Text>
        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}
        >
          <Text style={{ opacity: 0.7, marginTop: 4, fontSize: 16 }}>
            ${item.price}
          </Text>
        </View>
      </View>
      {dealPct > 0 && (
        <RibbonLT
          label={`-${dealPct}%`}
          color="#F07818" // màu chính như CSS
          bg="#fff" // màu nền card (quan trọng cho notch)
          offsetX={-70} // tinh chỉnh cho khớp card của bạn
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
});
