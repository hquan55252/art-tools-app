import { http } from "../lib/http";

export const getArtTools = async () => {
  const res = await http.get("/arts");
  return res.data;
};

export const uploadArtTool = async (formData) => {
  const res = await http.post("/arts", formData);
  return res.data;
};
