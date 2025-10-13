import axios from "axios";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export const http = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 10000,
});

http.interceptors.response.use(
  (res) => {
    return res;
  },
  (err) => {
    console.warn("API error:", err?.response?.status, err?.message);
    return Promise.reject(err);
  }
);
