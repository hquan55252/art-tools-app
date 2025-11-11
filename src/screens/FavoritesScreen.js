import { useState, useMemo } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect } from "react";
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
import ChipBar from "../components/ChipBar";
import SortButton from "../components/SortButton";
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
  const [brand, setBrand] = useState("All");
  const [sortOrder, setSortOrder] = useState("default"); // "default", "price-asc", "price-desc"

  // Debounce search text - chỉ update sau 300ms không gõ
  const debouncedSearchText = useDebounce(searchText, 300);

  // Auto-reset brand về "All" khi user bắt đầu search
  useEffect(() => {
    if (searchText.trim() !== "" && brand !== "All") {
      setBrand("All");
      Toast.show({
        type: "info",
        text1: "Tìm kiếm trong tất cả thương hiệu",
        visibilityTime: 2000,
      });
    }
  }, [searchText]);

  // Refresh khi screen được focus (quay lại tab Favorites)
  useFocusEffect(
    useCallback(() => {
      // Reset selection mode khi quay lại
      setSelectionMode(false);
      setSelectedIds(new Set());
    }, [])
  );

  // Derive brands từ favoriteItems (tương tự HomeScreen)
  const derivedBrands = useMemo(() => {
    // 1) lấy brand, loại null/rỗng, chuẩn hoá thường
    const lower = favoriteItems
      .map((x) => x?.brand?.trim())
      .filter(Boolean)
      .map((b) => b.toLowerCase());

    // 2) bỏ trùng bằng Set
    const uniq = Array.from(new Set(lower));

    // 3) viết hoa lại đẹp mắt (Arteza, Edding, ...)
    const pretty = uniq.map((s) => s.replace(/\b\w/g, (c) => c.toUpperCase()));

    // 4) sắp xếp A→Z và thêm "All" ở đầu
    pretty.sort();
    return ["All", ...pretty];
  }, [favoriteItems]);

  // Lọc sản phẩm theo brand VÀ search text
  const filteredFavorites = useMemo(() => {
    let result = favoriteItems;

    // Lọc theo brand
    if (brand !== "All") {
      const cur = brand.toLowerCase();
      result = result.filter(
        (item) => item?.brand?.trim()?.toLowerCase() === cur
      );
    }

    // Lọc theo search text
    if (debouncedSearchText.trim()) {
      const searchLower = debouncedSearchText.trim().toLowerCase();
      result = result.filter((item) =>
        item?.artName?.toLowerCase().includes(searchLower)
      );
    }

    // Sắp xếp theo giá
    if (sortOrder === "price-asc") {
      result = [...result].sort((a, b) => {
        const priceA =
          a.limitedTimeDeal > 0 ? a.price * (1 - a.limitedTimeDeal) : a.price;
        const priceB =
          b.limitedTimeDeal > 0 ? b.price * (1 - b.limitedTimeDeal) : b.price;
        return priceA - priceB;
      });
    } else if (sortOrder === "price-desc") {
      result = [...result].sort((a, b) => {
        const priceA =
          a.limitedTimeDeal > 0 ? a.price * (1 - a.limitedTimeDeal) : a.price;
        const priceB =
          b.limitedTimeDeal > 0 ? b.price * (1 - b.limitedTimeDeal) : b.price;
        return priceB - priceA;
      });
    }

    return result;
  }, [favoriteItems, brand, debouncedSearchText, sortOrder]);

  // Reset brand filter nếu không tồn tại trong derivedBrands
  useEffect(() => {
    if (!derivedBrands.includes(brand)) {
      setBrand("All");
    }
  }, [derivedBrands, brand]);

  // Tính toán text động cho nút "Xóa tất cả"
  const isFiltered = searchText.trim() !== "" || brand !== "All";
  const clearButtonText = isFiltered
    ? `Xóa ${filteredFavorites.length} hiển thị`
    : "Xóa tất cả";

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
    const itemsToDelete = filteredFavorites.length;
    const isFiltered = searchText.trim() !== "" || brand !== "All";

    const title = isFiltered ? "Xóa kết quả hiển thị" : "Xóa tất cả";
    const message = isFiltered
      ? `Bạn có chắc muốn xóa ${itemsToDelete} sản phẩm đang hiển thị?`
      : `Bạn có chắc muốn xóa tất cả ${favoriteItems.length} mục yêu thích?`;

    Alert.alert(title, message, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          if (isFiltered) {
            // Xóa chỉ các item trong filtered results
            const idsToRemove = new Set(
              filteredFavorites.map((item) => item.id)
            );
            removeMultiFavorites(idsToRemove);

            // Reset search/filter để user thấy kết quả mới
            setSearchText("");
            setBrand("All");

            Toast.show({
              type: "success",
              text1: `Đã xóa ${itemsToDelete} sản phẩm`,
              text2:
                "Còn lại " +
                (favoriteItems.length - itemsToDelete) +
                " sản phẩm",
            });
          } else {
            // Xóa toàn bộ favorites
            clearFavorites();

            Toast.show({
              type: "success",
              text1: "Đã xóa tất cả mục yêu thích",
            });
          }

          setSelectedIds(new Set());
          setSelectionMode(false);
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
            (favoriteItems.length === 0 || selectionMode) &&
              styles.disabledButton,
          ]}
          onPress={handleClearAll}
          disabled={favoriteItems.length === 0 || selectionMode}
        >
          <MaterialIcons name="delete-sweep" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>{clearButtonText}</Text>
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
              {/* Brand Filter Chips */}
              <ChipBar
                brands={derivedBrands}
                selected={brand}
                onSelect={setBrand}
              />
              {/* Sort Button */}
              <View style={styles.sortContainer}>
                <SortButton sortOrder={sortOrder} onSort={setSortOrder} />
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
  sortContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "flex-end",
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
