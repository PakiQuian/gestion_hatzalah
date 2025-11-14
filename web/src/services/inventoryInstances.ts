import {
  getInventoryInstances as apiGetInventoryInstances,
  getInventoryInstanceById as apiGetInventoryInstanceById,
  createInventoryInstance as apiCreateInventoryInstance,
} from "@/api/inventoryInstances";
import { InventoryInstance, CreateInventoryInstanceRequest } from "@/types/inventoryInstance";

export const getInventoryInstances = async (): Promise<InventoryInstance[]> => {
  return await apiGetInventoryInstances();
};

export const getInventoryInstanceById = async (id: number): Promise<InventoryInstance> => {
  return await apiGetInventoryInstanceById(id);
};

export const createInventoryInstance = async (
  data: CreateInventoryInstanceRequest
): Promise<InventoryInstance> => {
  return await apiCreateInventoryInstance(data);
};

