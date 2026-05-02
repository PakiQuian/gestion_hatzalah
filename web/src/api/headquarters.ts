import { apiClient } from "@/config/apiClient";
import { Headquarters } from "@/types/headquarters";

export const getHeadquarters = async (): Promise<Headquarters[]> => {
  const response = await apiClient.get("/headquarters");
  return response.data;
};

export const getHeadquarterById = async (id: number): Promise<Headquarters> => {
  const response = await apiClient.get(`/headquarters/${id}`);
  return response.data;
};

export const createHeadquarters = async (data: {
  name: string;
  address: string;
}): Promise<Headquarters> => {
  const response = await apiClient.post("/headquarters", data);
  return response.data;
};

export const updateHeadquarters = async (
  id: number,
  data: { name: string; address: string }
): Promise<Headquarters> => {
  const response = await apiClient.put(`/headquarters/${id}`, data);
  return response.data;
};

export const deleteHeadquarters = async (id: number): Promise<void> => {
  await apiClient.delete(`/headquarters/${id}`);
};

