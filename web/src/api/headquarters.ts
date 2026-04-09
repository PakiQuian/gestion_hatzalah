import { apiClient } from "@/config/apiClient";
import { Headquarters } from "@/types/headquarters";

export const getHeadquarters = async (): Promise<Headquarters[]> => {
  const response = await apiClient.get("/headquarters");
  return response.data;
};

export const createHeadquarters = async (data: {
  name: string;
  address: string;
}): Promise<Headquarters> => {
  const response = await apiClient.post("/headquarters", data);
  return response.data;
};

export const deleteHeadquarters = async (id: number): Promise<void> => {
  await apiClient.delete(`/headquarters/${id}`);
};

