import axios from "axios";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

console.log("📡 API Base URL:", BASE_URL);

export const http = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60 giây cho upload
});

http.interceptors.request.use(
  (config) => {
    const isFormData = config.data instanceof FormData;

    console.log(`[HTTP ${config.method.toUpperCase()}] ${config.url}`, {
      hasFormData: isFormData,
      baseURL: config.baseURL,
      timeout: config.timeout,
    });

    if (isFormData) {
      // React Native FormData không cần set Content-Type
      // Axios sẽ tự set boundary
      delete config.headers["Content-Type"];
      console.log(
        "[HTTP] FormData detected - Content-Type will be auto-set by axios"
      );
    } else {
      // JSON requests
      if (!config.headers["Content-Type"]) {
        config.headers["Content-Type"] = "application/json";
      }
    }

    config.headers["Accept"] = "application/json";
    return config;
  },
  (error) => {
    console.error("[HTTP Request Error]", error);
    return Promise.reject(error);
  }
);

http.interceptors.response.use(
  (res) => {
    console.log(`[HTTP Response] ${res.status} - ${res.config.url}`);
    return res;
  },
  (err) => {
    const errorDetails = {
      status: err?.response?.status,
      message: err?.message,
      url: err?.config?.url,
      method: err?.config?.method,
      data: err?.response?.data,
      code: err?.code, // Network code (ECONNABORTED, ENOTFOUND, etc)
    };

    console.warn("[HTTP Error]", errorDetails);

    // Provide more helpful error messages
    if (err?.code === "ECONNABORTED") {
      console.warn(
        "⏱️ Request timeout - network is slow or server not responding"
      );
    } else if (err?.code === "ENOTFOUND") {
      console.warn("❌ Network error - cannot reach API URL:", BASE_URL);
    } else if (err?.message === "Network Error") {
      console.warn("🌐 Network Error - check internet connection and API URL");
    }

    return Promise.reject(err);
  }
);
