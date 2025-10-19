import { useEffect, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { getArtTools } from "../api/api";
import ProductCard from "../components/ProductCard";
import ChipBar from "../components/ChipBar";
import { useDebounce } from "../hooks/useDebounce";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
  TextInput,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function HomeScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [brand, setBrand] = useState("All");
  const [searchText, setSearchText] = useState("");

  // Debounce search text - chỉ update sau 300ms không gõ
  const debouncedSearchText = useDebounce(searchText, 300);

  const filtered = useMemo(() => {
    let result = data;

    // Lọc theo brand
    if (brand !== "All") {
      const cur = brand.toLowerCase();
      result = result.filter(
        (item) => item?.brand?.trim()?.toLowerCase() === cur
      );
    }

    // Lọc theo search text (debouncedSearchText)
    if (debouncedSearchText.trim()) {
      const searchLower = debouncedSearchText.trim().toLowerCase();
      result = result.filter((item) =>
        item?.artName?.toLowerCase().includes(searchLower)
      );
    }

    return result;
  }, [data, brand, debouncedSearchText]);

  const load = async () => {
    setIsLoading(true);
    try {
      const items = await getArtTools();
      setData(items);
    } catch (error) {
      Alert.alert("Lỗi", "Không tải được danh sách sản phẩm");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Force re-render khi quay lại HomeTab để hiển thị icon tim cập nhật
  useFocusEffect(
    useCallback(() => {
      // Component re-render tự động, ProductCard sẽ check isFavorite() lại
    }, [])
  );

  const derivedBrands = useMemo(() => {
    // 1) lấy brand, loại null/rỗng, chuẩn hoá thường
    const lower = data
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
  }, [data]);

  useEffect(() => {
    // nếu brand hiện tại không nằm trong derivedBrands -> đặt lại "All"
    if (!derivedBrands.includes(brand)) {
      setBrand("All");
    }
  }, [derivedBrands, brand]);

  return (
    <View style={styles.container}>
      {/* list sản phẩm */}
      {isLoading ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" style={{ marginBottom: 16 }} />
          <Text style={{ fontSize: 16, fontWeight: "600" }}>Loading...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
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
                  />
                )}
              </View>
              {/* Brand Filter Chips */}
              <ChipBar
                brands={derivedBrands}
                selected={brand}
                onSelect={setBrand}
              />
            </>
          }
          renderItem={({ item }) => (
            <ProductCard
              item={item}
              onPress={() => navigation.navigate("Detail", { id: item.id })}
            />
          )}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 12 }}
          ListEmptyComponent={
            <Text style={{ textAlign: "center" }}>Chưa có sản phẩm</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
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
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    paddingVertical: 4,
  },
});
