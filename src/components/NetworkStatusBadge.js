import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useNetworkStatusContext } from "../context/NetworkStatusContext";

/**
 * Global Network Status Badge Component
 * Hiển thị ở toàn bộ app khi trạng thái mạng thay đổi
 */
export default function NetworkStatusBadge() {
  const { isOnline, showBadge } = useNetworkStatusContext();

  // Không hiển thị nếu badge không active
  if (!showBadge) {
    return null;
  }

  return (
    <View
      style={[
        styles.badge,
        isOnline ? styles.badgeOnline : styles.badgeOffline,
      ]}
    >
      <MaterialIcons
        name={isOnline ? "cloud-done" : "storage"}
        size={16}
        color="#fff"
        style={{ marginRight: 6 }}
      />
      <Text style={styles.badgeText}>
        {isOnline
          ? "☁️ Online - Dữ liệu từ API"
          : "📦 Offline - Dữ liệu từ cache"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 6,
  },
  badgeOnline: {
    backgroundColor: "#4CAF50",
  },
  badgeOffline: {
    backgroundColor: "#FF9800",
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
});
