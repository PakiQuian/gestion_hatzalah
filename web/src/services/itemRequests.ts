import {
  getItemRequests as apiGetItemRequests,
  getPendingItemRequests as apiGetPendingItemRequests,
  markItemRequestAsReady as apiMarkAsReady,
  deleteItemRequest as apiDeleteItemRequest,
} from "@/api/itemRequests";
import { ItemRequest } from "@/types/itemRequest";

export const getItemRequests = async (): Promise<ItemRequest[]> => {
  return await apiGetItemRequests();
};

export const getPendingItemRequests = async (): Promise<ItemRequest[]> => {
  return await apiGetPendingItemRequests();
};

export const markItemRequestAsReady = async (id: number): Promise<void> => {
  return await apiMarkAsReady(id);
};

export const deleteItemRequest = async (id: number): Promise<void> => {
  return await apiDeleteItemRequest(id);
};
