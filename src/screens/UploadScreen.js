import React, { useState, useRef } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  TextInput,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { MaterialIcons, Entypo } from "@expo/vector-icons";
import { uploadArtTool } from "../api/api";

export default function UploadScreen() {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    artName: "",
    brand: "",
    price: "",
    limitedTimeDeal: "",
    description: "",
  });

  // Xin quyền camera
  const handleCameraPermission = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result?.granted) {
        Alert.alert("Lỗi", "Cần cấp quyền truy cập camera");
        return false;
      }
    }
    return true;
  };

  // Chụp ảnh từ camera
  const handleTakePhoto = async () => {
    const hasPermission = await handleCameraPermission();
    if (hasPermission) {
      setIsCameraOpen(true);
    }
  };

  // Xử lý lưu ảnh từ camera
  const handleCapture = async (photo) => {
    setSelectedImage(photo.uri);
    setIsCameraOpen(false);
  };

  // Chụp ảnh từ camera - sử dụng ref
  const handleCapturePhoto = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
        });
        handleCapture(photo);
      } catch (error) {
        Alert.alert("Lỗi", "Không thể chụp ảnh. Vui lòng thử lại.");
        console.error(error);
      }
    }
  };

  // Chọn ảnh từ thư viện
  // Chọn ảnh từ thư viện
  const handlePickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Lỗi", "Cần cấp quyền truy cập thư viện ảnh");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        let imageUri = result.assets[0].uri;

        console.log("Raw image URI from gallery:", imageUri);
        console.log("Image width:", result.assets[0].width);
        console.log("Image height:", result.assets[0].height);

        // React Native Image component chỉ cần URI như vậy
        // Không cần thêm file:// prefix
        setSelectedImage(imageUri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert(
        "Lỗi",
        "Không thể chọn ảnh từ thư viện: " + (error.message || "Unknown error")
      );
    }
  };

  // Xóa ảnh đã chọn
  const handleRemoveImage = () => {
    setSelectedImage(null);
  };

  // Upload sản phẩm với retry logic
  const handleUpload = async (retryCount = 0) => {
    // Validation
    if (!formData.artName.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên sản phẩm");
      return;
    }
    if (!formData.brand.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập thương hiệu");
      return;
    }
    if (!formData.price || isNaN(formData.price)) {
      Alert.alert("Lỗi", "Vui lòng nhập giá hợp lệ");
      return;
    }
    if (!selectedImage) {
      Alert.alert("Lỗi", "Vui lòng chọn hoặc chụp ảnh sản phẩm");
      return;
    }

    if (retryCount === 0) {
      setIsUploading(true);
    }

    try {
      const imageUri = selectedImage;
      console.log(
        `\n📤 [Attempt ${retryCount + 1}] Uploading image from URI:`,
        imageUri
      );

      // Tạo FormData
      const uploadData = new FormData();
      uploadData.append("artName", formData.artName.trim());
      uploadData.append("brand", formData.brand.trim());
      uploadData.append("price", parseFloat(formData.price));
      uploadData.append(
        "limitedTimeDeal",
        formData.limitedTimeDeal
          ? parseFloat(formData.limitedTimeDeal) / 100
          : 0
      );
      uploadData.append("description", formData.description.trim());

      // Xác định loại file từ URI
      let mimeType = "image/jpeg";
      if (imageUri.includes(".png")) {
        mimeType = "image/png";
      } else if (imageUri.includes(".gif")) {
        mimeType = "image/gif";
      } else if (imageUri.includes(".webp")) {
        mimeType = "image/webp";
      }

      const imageName = `product_${Date.now()}.jpg`;

      // Thêm ảnh vào FormData
      uploadData.append("image", {
        uri: imageUri,
        type: mimeType,
        name: imageName,
      });

      console.log("FormData created with:", {
        artName: formData.artName,
        brand: formData.brand,
        price: formData.price,
        mimeType: mimeType,
        imageName: imageName,
        imageUri: imageUri,
      });

      const response = await uploadArtTool(uploadData);
      console.log("✅ Upload success:", response);

      Alert.alert("Thành công", "Sản phẩm đã được upload thành công");

      // Reset form
      setFormData({
        artName: "",
        brand: "",
        price: "",
        limitedTimeDeal: "",
        description: "",
      });
      setSelectedImage(null);
      setIsUploading(false);
    } catch (error) {
      console.error("\n❌ Upload error details:", {
        message: error?.message,
        code: error?.code,
        response: error?.response?.data,
        status: error?.response?.status,
        url: error?.config?.url,
      });

      // Xử lý các loại lỗi khác nhau
      const isNetworkError =
        error?.message === "Network Error" || error?.code === "ENOTFOUND";
      const isTimeoutError = error?.code === "ECONNABORTED";
      const canRetry = retryCount < 2 && (isNetworkError || isTimeoutError);

      let errorMessage = "";
      if (isNetworkError) {
        errorMessage = `🌐 Lỗi mạng: Kiểm tra kết nối Internet hoặc URL API`;
      } else if (isTimeoutError) {
        errorMessage = `⏱️ Timeout: Server không phản hồi kịp thời`;
      } else if (error?.response?.status) {
        errorMessage = `Lỗi server ${error.response.status}: ${
          error.response.data?.message || error.message
        }`;
      } else {
        errorMessage = error?.message || "Không thể upload sản phẩm";
      }

      if (canRetry) {
        Alert.alert(
          "Lỗi kết nối",
          `${errorMessage}\n\nThử lại? (Lần ${retryCount + 1}/3)`,
          [
            { text: "Hủy", onPress: () => setIsUploading(false) },
            {
              text: "Thử lại",
              onPress: () => {
                setIsUploading(false);
                // Đợi 1 giây rồi thử lại
                setTimeout(() => {
                  setIsUploading(true);
                  handleUpload(retryCount + 1);
                }, 1000);
              },
            },
          ]
        );
      } else {
        Alert.alert("Lỗi Upload", errorMessage);
        setIsUploading(false);
      }
    }
  };

  // Hiển thị camera
  if (isCameraOpen) {
    return (
      <CameraView ref={cameraRef} style={styles.camera}>
        <View style={styles.cameraButtonContainer}>
          <TouchableOpacity
            style={styles.cameraCancelButton}
            onPress={() => setIsCameraOpen(false)}
          >
            <MaterialIcons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cameraCaptureButton}
            onPress={handleCapturePhoto}
          >
            <MaterialIcons name="photo-camera" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </CameraView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Tiêu đề */}
        <Text style={styles.title}>Upload Sản Phẩm</Text>

        {/* Ảnh Preview */}
        {selectedImage ? (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: selectedImage }}
              style={styles.image}
              onError={(error) => {
                console.error("Image loading error:", error);
                Alert.alert("Lỗi", "Không thể tải ảnh. URI: " + selectedImage);
              }}
              onLoad={() => {
                console.log("Image loaded successfully from:", selectedImage);
              }}
            />
            <TouchableOpacity
              style={styles.removeImageButton}
              onPress={handleRemoveImage}
            >
              <MaterialIcons name="delete" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.imagePlaceholder}>
            <MaterialIcons name="image" size={48} color="#ccc" />
            <Text style={styles.placeholderText}>Chưa chọn ảnh</Text>
          </View>
        )}

        {/* Nút chụp ảnh / Chọn từ thư viện */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.actionButton, styles.cameraButton]}
            onPress={handleTakePhoto}
          >
            <MaterialIcons name="photo-camera" size={24} color="#fff" />
            <Text style={styles.buttonText}>Chụp Ảnh</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.galleryButton]}
            onPress={handlePickImage}
          >
            <MaterialIcons name="photo-library" size={24} color="#fff" />
            <Text style={styles.buttonText}>Chọn từ Thư Viện</Text>
          </TouchableOpacity>
        </View>

        {/* Form nhập thông tin sản phẩm */}
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Thông Tin Sản Phẩm</Text>

          {/* Tên sản phẩm */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Tên Sản Phẩm *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập tên sản phẩm"
              placeholderTextColor="#999"
              value={formData.artName}
              onChangeText={(text) =>
                setFormData({ ...formData, artName: text })
              }
            />
          </View>

          {/* Thương hiệu */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Thương Hiệu *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập thương hiệu"
              placeholderTextColor="#999"
              value={formData.brand}
              onChangeText={(text) => setFormData({ ...formData, brand: text })}
            />
          </View>

          {/* Giá */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Giá (VNĐ) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập giá"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
            />
          </View>

          {/* Giảm giá */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Giảm Giá (%) (Tùy chọn)</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập % giảm giá (0-100)"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
              value={formData.limitedTimeDeal}
              onChangeText={(text) =>
                setFormData({ ...formData, limitedTimeDeal: text })
              }
            />
          </View>

          {/* Mô tả */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Mô Tả (Tùy chọn)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Nhập mô tả sản phẩm"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              value={formData.description}
              onChangeText={(text) =>
                setFormData({ ...formData, description: text })
              }
            />
          </View>
        </View>

        {/* Nút Upload */}
        <TouchableOpacity
          style={[
            styles.uploadButton,
            isUploading && styles.uploadButtonDisabled,
          ]}
          onPress={handleUpload}
          disabled={isUploading}
        >
          {isUploading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <MaterialIcons name="cloud-upload" size={24} color="#fff" />
              <Text style={styles.uploadButtonText}>Upload Sản Phẩm</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  imagePlaceholder: {
    width: "100%",
    height: 200,
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    borderStyle: "dashed",
    borderColor: "#ccc",
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  placeholderText: {
    marginTop: 8,
    fontSize: 14,
    color: "#999",
  },
  imageContainer: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  removeImageButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 20,
    padding: 8,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  cameraButton: {
    backgroundColor: "#FF6B6B",
  },
  galleryButton: {
    backgroundColor: "#4ECDC4",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  formContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#333",
  },
  textArea: {
    textAlignVertical: "top",
    paddingTop: 10,
  },
  uploadButton: {
    backgroundColor: "#2ECC71",
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  uploadButtonDisabled: {
    backgroundColor: "#95A5A6",
  },
  uploadButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  camera: {
    flex: 1,
  },
  cameraButtonContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 20,
    gap: 16,
  },
  cameraCaptureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FF6B6B",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraCancelButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
});
