import { apiClient } from "@/config/apiClient";
import { Headquarters } from "@/types/headquarters";

export const getHeadquarters = async (): Promise<Headquarters[]> => {
  const response = await apiClient.get("/headquarters");
  return response.data;
};

