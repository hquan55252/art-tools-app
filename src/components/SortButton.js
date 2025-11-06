import { View, Text, StyleSheet, Pressable, Modal } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";

export default function SortButton({ sortOrder, onSort }) {
  const [showModal, setShowModal] = useState(false);

  const handleSort = (order) => {
    onSort(order);
    setShowModal(false);
  };

  const getSortLabel = () => {
    switch (sortOrder) {
      case "price-asc":
        return "Giá: Thấp → Cao";
      case "price-desc":
        return "Giá: Cao → Thấp";
      default:
        return "Sắp xếp";
    }
  };

  return (
    <>
      <Pressable
        style={[
          styles.sortButton,
          sortOrder && sortOrder !== "default" && styles.sortButtonActive,
        ]}
        onPress={() => setShowModal(true)}
      >
        <MaterialIcons
          name="sort"
          size={18}
          color={sortOrder && sortOrder !== "default" ? "#FF6A00" : "#666"}
        />
        <Text
          style={[
            styles.sortButtonText,
            sortOrder && sortOrder !== "default" && styles.sortButtonTextActive,
          ]}
        >
          {getSortLabel()}
        </Text>
      </Pressable>

      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowModal(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sắp xếp theo giá</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </Pressable>
            </View>

            <Pressable
              style={[
                styles.sortOption,
                sortOrder === "default" && styles.sortOptionActive,
              ]}
              onPress={() => handleSort("default")}
            >
              <MaterialIcons
                name="swap-vert"
                size={20}
                color={sortOrder === "default" ? "#FF6A00" : "#666"}
              />
              <Text
                style={[
                  styles.sortOptionText,
                  sortOrder === "default" && styles.sortOptionTextActive,
                ]}
              >
                Mặc định
              </Text>
              {sortOrder === "default" && (
                <MaterialIcons name="check" size={20} color="#FF6A00" />
              )}
            </Pressable>

            <Pressable
              style={[
                styles.sortOption,
                sortOrder === "price-asc" && styles.sortOptionActive,
              ]}
              onPress={() => handleSort("price-asc")}
            >
              <MaterialIcons
                name="arrow-upward"
                size={20}
                color={sortOrder === "price-asc" ? "#FF6A00" : "#666"}
              />
              <Text
                style={[
                  styles.sortOptionText,
                  sortOrder === "price-asc" && styles.sortOptionTextActive,
                ]}
              >
                Giá: Thấp đến Cao
              </Text>
              {sortOrder === "price-asc" && (
                <MaterialIcons name="check" size={20} color="#FF6A00" />
              )}
            </Pressable>

            <Pressable
              style={[
                styles.sortOption,
                sortOrder === "price-desc" && styles.sortOptionActive,
              ]}
              onPress={() => handleSort("price-desc")}
            >
              <MaterialIcons
                name="arrow-downward"
                size={20}
                color={sortOrder === "price-desc" ? "#FF6A00" : "#666"}
              />
              <Text
                style={[
                  styles.sortOptionText,
                  sortOrder === "price-desc" && styles.sortOptionTextActive,
                ]}
              >
                Giá: Cao đến Thấp
              </Text>
              {sortOrder === "price-desc" && (
                <MaterialIcons name="check" size={20} color="#FF6A00" />
              )}
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  sortButtonActive: {
    borderColor: "#FF6A00",
    backgroundColor: "#FFF3E8",
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#666",
  },
  sortButtonTextActive: {
    color: "#A4550A",
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    width: "80%",
    maxWidth: 320,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  sortOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  sortOptionActive: {
    backgroundColor: "#FFF3E8",
  },
  sortOptionText: {
    flex: 1,
    fontSize: 15,
    color: "#333",
  },
  sortOptionTextActive: {
    color: "#A4550A",
    fontWeight: "600",
  },
});
