import { apiClient } from "@/config/apiClient";
import { ItemRequest } from "@/types/itemRequest";

export const getItemRequests = async (): Promise<ItemRequest[]> => {
  const response = await apiClient.get("/item-requests");
  return response.data;
};

export const getPendingItemRequests = async (): Promise<ItemRequest[]> => {
  const response = await apiClient.get("/item-requests/pending");
  return response.data;
};

export const markItemRequestAsReady = async (id: number): Promise<void> => {
  await apiClient.patch(`/item-requests/${id}/ready`);
};

export const deleteItemRequest = async (id: number): Promise<void> => {
  await apiClient.delete(`/item-requests/${id}`);
};
