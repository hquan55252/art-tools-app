import { useEffect, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { getArtTools } from "../api/api";
import ProductCard from "../components/ProductCard";
import ChipBar from "../components/ChipBar";
import SortButton from "../components/SortButton";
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
import {
  getAllArtTools,
  saveArtTools,
  hasCachedData,
} from "../services/database";

export default function HomeScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [brand, setBrand] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [dataSource, setDataSource] = useState(""); // "cache" or "api"
  const [sortOrder, setSortOrder] = useState("default"); // "default", "price-asc", "price-desc"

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
  }, [data, brand, debouncedSearchText, sortOrder]);

  /**
   * Load data với offline-first strategy:
   * 1. Load từ database trước (nếu có)
   * 2. Fetch từ API ở background
   * 3. Update database với data mới
   */
  const load = async () => {
    setIsLoading(true);
    try {
      // Bước 1: Kiểm tra xem có cached data không
      const hasCached = await hasCachedData();

      if (hasCached) {
        // Load từ database trước để hiển thị ngay
        const cachedData = await getAllArtTools();
        setData(cachedData);
        setDataSource("cache");
        setIsLoading(false);

        // Fetch API ở background để update
        try {
          const apiData = await getArtTools();
          await saveArtTools(apiData);
          setData(apiData);
          setDataSource("api");
          console.log("✅ Updated data from API");
        } catch (apiError) {
          // Nếu API fail, vẫn giữ cached data và giữ dataSource="cache"
          console.warn("⚠️ API fetch failed, using cached data:", apiError);
          // dataSource đã là "cache" từ trước, không cần set lại
        }
      } else {
        // Không có cache, bắt buộc phải fetch từ API
        try {
          const apiData = await getArtTools();
          await saveArtTools(apiData);
          setData(apiData);
          setDataSource("api");
          setIsLoading(false);
        } catch (apiError) {
          // Không có cache và API fail → hiển thị error
          setIsLoading(false);
          Alert.alert(
            "Lỗi",
            "Không tải được danh sách sản phẩm. Vui lòng kiểm tra kết nối mạng."
          );
        }
      }
    } catch (error) {
      setIsLoading(false);
      console.error("❌ Load error:", error);
      Alert.alert("Lỗi", "Đã xảy ra lỗi khi tải dữ liệu");
    }
  };

  /**
   * Pull to refresh - force fetch từ API
   */
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const apiData = await getArtTools();
      await saveArtTools(apiData);
      setData(apiData);
      setDataSource("api");
    } catch (error) {
      // API fail (offline) → set lại dataSource="cache"
      setDataSource("cache");
      Alert.alert("Lỗi", "Không thể làm mới dữ liệu. Đang ở chế độ Offline.");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Force re-render khi quay lại HomeTab để hiển thị icon tim cập nhật
  useFocusEffect(
    useCallback(() => {
      // Component re-render tự động, ProductCard sẽ check isFavorite() lại
      // KHÔNG hiển thị badge khi quay lại tab (đã xóa logic cũ)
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
          <Text style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
            {dataSource === "cache"
              ? "Loading from cache..."
              : "Fetching from API..."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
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
              {/* Sort Button */}
              <View style={styles.sortContainer}>
                <SortButton sortOrder={sortOrder} onSort={setSortOrder} />
              </View>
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
  sortContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
});
