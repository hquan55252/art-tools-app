import { useEffect, useMemo, useState } from "react";
import { getArtTools } from "../api/api";
import ProductCard from "../components/ProductCard";
import ChipBar from "../components/ChipBar";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function HomeScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [brand, setBrand] = useState("All");

  const filtered = useMemo(() => {
    if (brand === "All") return data;
    const cur = brand.toLowerCase();
    return data.filter((item) => item?.brand?.trim()?.toLowerCase() === cur);
  }, [data, brand]);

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

  // BRANDS động từ dữ liệu API
  // gom brand duy nhất từ data, chuẩn hoá chữ, sắp xếp, rồi thêm "All" ở đầu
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
            <ChipBar
              brands={derivedBrands}
              selected={brand}
              onSelect={setBrand}
            />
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
});
