import { apiClient } from "@/config/apiClient";
import {
  InventoryInstance,
  CreateInventoryInstanceRequest,
  LowStockResponse,
} from "@/types/inventoryInstance";

export const getInventoryInstances = async (search?: string, status?: string): Promise<InventoryInstance[]> => {
  const params = new URLSearchParams();
  if (search) {
    params.append("search", search);
  }
  if (status && status !== "all") {
    params.append("status", status);
  }
  const response = await apiClient.get(`/inventory-instances?${params.toString()}`);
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

export const updateInventoryInstance = async (
  id: number,
  data: CreateInventoryInstanceRequest
): Promise<InventoryInstance> => {
  const response = await apiClient.put(`/inventory-instances/${id}`, data);
  return response.data;
};

export const deleteInventoryInstance = async (id: number): Promise<void> => {
  await apiClient.delete(`/inventory-instances/${id}`);
};

export const getLowStock = async (): Promise<LowStockResponse> => {
  const response = await apiClient.get("/inventory-instances/low-stock");
  return response.data;
};

