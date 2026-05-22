import {
  getInventoryInstances as apiGetInventoryInstances,
  getMyInventoryInstances as apiGetMyInventoryInstances,
  getInventoryInstanceById as apiGetInventoryInstanceById,
  createInventoryInstance as apiCreateInventoryInstance,
  updateInventoryInstance as apiUpdateInventoryInstance,
  deleteInventoryInstance as apiDeleteInventoryInstance,
} from "@/api/inventoryInstances";
import { InventoryInstance, CreateInventoryInstanceRequest } from "@/types/inventoryInstance";

export const getInventoryInstances = async (
  search?: string,
  status?: string,
  headquarterFK?: number,
  institutionFK?: number,
  volunteerFK?: number,
): Promise<InventoryInstance[]> => {
  return await apiGetInventoryInstances(search, status, headquarterFK, institutionFK, volunteerFK);
};

export const getMyInventoryInstances = async (
  search?: string,
  status?: string,
  locationType?: string,
  locationId?: string,
): Promise<InventoryInstance[]> => {
  return await apiGetMyInventoryInstances(search, status, locationType, locationId);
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

