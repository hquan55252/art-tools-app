import * as FileSystem from "expo-file-system";
import { Alert } from "react-native";

/**
 * Xử lý URI ảnh từ các nguồn khác nhau (camera, gallery, etc)
 * Chuyển đổi sang định dạng hợp lệ cho upload
 */
export const processImageUri = async (uri) => {
  if (!uri) {
    throw new Error("URI ảnh không hợp lệ");
  }

  try {
    console.log("Original URI:", uri);

    // Kiểm tra xem file có tồn tại không
    const fileInfo = await FileSystem.getInfoAsync(uri);
    console.log("File info:", fileInfo);

    if (!fileInfo.exists) {
      throw new Error("File ảnh không tồn tại");
    }

    // Nếu URI là đường dẫn tuyệt đối nhưng không có scheme, thêm file://
    let processedUri = uri;
    if (!uri.startsWith("file://") && !uri.startsWith("http")) {
      processedUri = `file://${uri}`;
    }

    return {
      uri: processedUri,
      size: fileInfo.size,
      exists: fileInfo.exists,
    };
  } catch (error) {
    console.error("Error processing image URI:", error);
    throw error;
  }
};

/**
 * Copy ảnh sang thư mục temp để đảm bảo quyền truy cập
 * Giải quyết vấn đề khi ảnh từ gallery không thể đọc
 */
export const copyImageToTemp = async (sourceUri) => {
  try {
    console.log("Copying image from:", sourceUri);

    const filename = sourceUri.split("/").pop() || `image_${Date.now()}.jpg`;
    const tempPath = `${FileSystem.cacheDirectory}${filename}`;

    // Copy file sang cache directory
    await FileSystem.copyAsync({
      from: sourceUri,
      to: tempPath,
    });

    console.log("Image copied to:", tempPath);

    // Verify file được copy thành công
    const info = await FileSystem.getInfoAsync(tempPath);
    if (!info.exists) {
      throw new Error("Copy file thất bại");
    }

    return tempPath;
  } catch (error) {
    console.error("Error copying image to temp:", error);
    throw new Error(`Không thể sao chép ảnh: ${error.message}`);
  }
};

/**
 * Validate ảnh trước khi upload
 */
export const validateImage = async (uri) => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);

    // Kiểm tra file có tồn tại
    if (!fileInfo.exists) {
      throw new Error("File ảnh không tồn tại");
    }

    // Kiểm tra kích thước (max 10MB)
    const sizeMB = fileInfo.size / (1024 * 1024);
    if (sizeMB > 10) {
      throw new Error(`Kích thước ảnh quá lớn (${sizeMB.toFixed(2)}MB > 10MB)`);
    }

    // Kiểm tra định dạng
    const ext = uri.split(".").pop()?.toLowerCase();
    const validFormats = ["jpg", "jpeg", "png", "gif", "webp"];
    if (!validFormats.includes(ext)) {
      throw new Error(`Định dạng không hỗ trợ: ${ext}`);
    }

    console.log("Image validation passed", {
      exists: fileInfo.exists,
      size: `${sizeMB.toFixed(2)}MB`,
      format: ext,
    });

    return true;
  } catch (error) {
    console.error("Image validation failed:", error);
    throw error;
  }
};

/**
 * Lấy thông tin ảnh để hiển thị
 */
export const getImageInfo = async (uri) => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    const sizeMB = fileInfo.size / (1024 * 1024);

    return {
      uri,
      size: `${sizeMB.toFixed(2)} MB`,
      exists: fileInfo.exists,
      isDirectory: fileInfo.isDirectory,
    };
  } catch (error) {
    console.error("Error getting image info:", error);
    return null;
  }
};
