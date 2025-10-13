import { http } from "../lib/http";

export const getArtTools = async () => {
  const res = await http.get("/arts");
  return res.data;
};
