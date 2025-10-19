import { useState, useMemo } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useDebounce } from "../hooks/useDebounce";
import ProductCard from "../components/ProductCard";
import { useFavorites } from "../context/FavoritesContext";
import Toast from "react-native-toast-message";

export default function FavoritesScreen({ navigation }) {
  const {
    favoriteItems,
    removeFromFavorites,
    removeMultiFavorites,
    clearFavorites,
  } = useFavorites();

  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [searchText, setSearchText] = useState("");

  // Debounce search text - chỉ update sau 300ms không gõ
  const debouncedSearchText = useDebounce(searchText, 300);

  // Refresh khi screen được focus (quay lại tab Favorites)
  useFocusEffect(
    useCallback(() => {
      // Reset selection mode khi quay lại
      setSelectionMode(false);
      setSelectedIds(new Set());
    }, [])
  );

  // Lọc sản phẩm theo search text
  const filteredFavorites = useMemo(() => {
    if (!debouncedSearchText.trim()) return favoriteItems;
    const searchLower = debouncedSearchText.trim().toLowerCase();
    return favoriteItems.filter((item) =>
      item?.artName?.toLowerCase().includes(searchLower)
    );
  }, [favoriteItems, debouncedSearchText]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return;
    removeMultiFavorites(selectedIds);
    setSelectedIds(new Set());
    setSelectionMode(false);
    Toast.show({
      type: "success",
      text1: `Đã xóa ${selectedIds.size} sản phẩm`,
    });
  };

  const handleClearAll = () => {
    Alert.alert("Xóa tất cả", "Bạn có chắc muốn xóa tất cả mục yêu thích?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          clearFavorites();
          setSelectedIds(new Set());
          setSelectionMode(false);
          Toast.show({
            type: "success",
            text1: "Đã xóa tất cả mục yêu thích",
          });
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Action Buttons - Header */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={[styles.actionButton, styles.selectButton]}
          onPress={() => {
            setSelectionMode((s) => !s);
            if (selectionMode) setSelectedIds(new Set());
          }}
        >
          <MaterialIcons
            name={selectionMode ? "close" : "check-box-outline-blank"}
            size={20}
            color="#fff"
          />
          <Text style={styles.actionButtonText}>
            {selectionMode ? `Hủy (${selectedIds.size})` : "Chọn"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.deleteButton,
            selectedIds.size === 0 && styles.disabledButton,
          ]}
          onPress={handleDeleteSelected}
          disabled={selectedIds.size === 0}
        >
          <MaterialIcons name="delete" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Xóa đã chọn</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.clearButton,
            favoriteItems.length === 0 && styles.disabledButton,
          ]}
          onPress={handleClearAll}
          disabled={favoriteItems.length === 0}
        >
          <MaterialIcons name="delete-sweep" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Xóa tất cả</Text>
        </TouchableOpacity>
      </View>

      {favoriteItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="favorite-border" size={64} color="#ccc" />
          <Text style={styles.emptyTitle}>Danh sách yêu thích trống</Text>
          <Text style={styles.emptySubtitle}>
            Thêm những sản phẩm yêu thích của bạn từ trang Home
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredFavorites}
          keyExtractor={(item) => String(item.id)}
          // NEW: header tương tự Home (tiêu đề / spacing)
          ListHeaderComponent={
            <>
              {/* Search Bar */}
              <View style={styles.searchContainer}>
                <MaterialIcons
                  name="search"
                  size={20}
                  color="#999"
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Tìm kiếm sản phẩm..."
                  placeholderTextColor="#999"
                  value={searchText}
                  onChangeText={setSearchText}
                />
                {searchText.length > 0 && (
                  <MaterialIcons
                    name="clear"
                    size={20}
                    color="#999"
                    onPress={() => setSearchText("")}
                    style={{ cursor: "pointer" }}
                  />
                )}
              </View>
              {/* Header Info */}
              <View style={styles.listHeader}>
                <Text style={styles.headerTitle}>Danh sách yêu thích</Text>
                <Text style={styles.headerSubtitle}>
                  {filteredFavorites.length} / {favoriteItems.length} sản phẩm
                </Text>
              </View>
            </>
          }
          renderItem={({ item }) => (
            <View>
              <View style={styles.productCardWrapper}>
                <ProductCard
                  item={item}
                  onPress={() => {
                    // Nếu không ở selection mode, chuyển sang detail
                    if (!selectionMode) {
                      navigation.navigate("Detail", { id: item.id });
                    }
                  }}
                  onLongPress={() => {
                    if (!selectionMode) {
                      setSelectionMode(true);
                      setSelectedIds(new Set([item.id]));
                    } else {
                      toggleSelect(item.id);
                    }
                  }}
                  selected={selectedIds.has(item.id)}
                  selectionMode={selectionMode}
                  onSelect={(id) => toggleSelect(id)}
                />
              </View>
              {/* nút xóa 1 item - khi không ở selection mode */}
              {!selectionMode && (
                <TouchableOpacity
                  style={styles.singleDeleteButton}
                  onPress={() => {
                    removeFromFavorites(item.id);
                    Toast.show({
                      type: "info",
                      text1: "Đã xóa khỏi danh sách yêu thích",
                    });
                  }}
                >
                  <MaterialIcons
                    name="delete-outline"
                    size={18}
                    color="#d9534f"
                  />
                  <Text style={styles.singleDeleteText}>Xóa</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 12 }}
          ListEmptyComponent={
            <View style={styles.noResultsContainer}>
              <MaterialIcons name="search-off" size={48} color="#ddd" />
              <Text style={styles.noResultsText}>Không tìm thấy sản phẩm</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  actionBar: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#fff",
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 6,
    gap: 6,
  },
  selectButton: {
    backgroundColor: "#2196F3",
  },
  deleteButton: {
    backgroundColor: "#f44336",
  },
  clearButton: {
    backgroundColor: "#FF9800",
  },
  disabledButton: {
    opacity: 0.5,
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderColor: "#ddd",
    borderWidth: 1,
    marginHorizontal: 12,
    marginBottom: 8,
    marginTop: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    paddingVertical: 4,
  },
  listHeader: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#f5f5f5",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 4,
  },
  productCardWrapper: {
    marginHorizontal: 12,
    marginVertical: 6,
  },
  singleDeleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginRight: 12,
    marginBottom: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 4,
  },
  singleDeleteText: {
    color: "#d9534f",
    fontWeight: "600",
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
  },
  noResultsContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  noResultsText: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
  },
});
