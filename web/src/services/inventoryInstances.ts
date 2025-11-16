import {
  getInventoryInstances as apiGetInventoryInstances,
  getInventoryInstanceById as apiGetInventoryInstanceById,
  createInventoryInstance as apiCreateInventoryInstance,
  updateInventoryInstance as apiUpdateInventoryInstance,
  deleteInventoryInstance as apiDeleteInventoryInstance,
} from "@/api/inventoryInstances";
import { InventoryInstance, CreateInventoryInstanceRequest } from "@/types/inventoryInstance";

export const getInventoryInstances = async (search?: string, status?: string): Promise<InventoryInstance[]> => {
  return await apiGetInventoryInstances(search, status);
};

export const getInventoryInstanceById = async (id: number): Promise<InventoryInstance> => {
  return await apiGetInventoryInstanceById(id);
};

export const createInventoryInstance = async (
  data: CreateInventoryInstanceRequest
): Promise<InventoryInstance> => {
  return await apiCreateInventoryInstance(data);
};

export const updateInventoryInstance = async (
  id: number,
  data: CreateInventoryInstanceRequest
): Promise<InventoryInstance> => {
  return await apiUpdateInventoryInstance(id, data);
};

export const deleteInventoryInstance = async (id: number): Promise<void> => {
  return await apiDeleteInventoryInstance(id);
};

