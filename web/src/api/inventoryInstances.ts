import { apiClient } from "@/config/apiClient";
import { InventoryInstance, CreateInventoryInstanceRequest } from "@/types/inventoryInstance";

export const getInventoryInstances = async (): Promise<InventoryInstance[]> => {
  const response = await apiClient.get("/inventory-instances");
  return response.data;
};

export const getInventoryInstanceById = async (id: number): Promise<InventoryInstance> => {
  const response = await apiClient.get(`/inventory-instances/${id}`);
  return response.data;
};

export const createInventoryInstance = async (
  data: CreateInventoryInstanceRequest
): Promise<InventoryInstance> => {
  const response = await apiClient.post("/inventory-instances", data);
  return response.data;
};

