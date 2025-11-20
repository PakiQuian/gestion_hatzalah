import { apiClient } from "@/config/apiClient";
import { Item, CreateItemRequest, UpdateItemRequest } from "@/types/item";

export const getItems = async (search?: string): Promise<Item[]> => {
  const params = new URLSearchParams();
  if (search) {
    params.append("search", search);
  }
  const response = await apiClient.get(`/items?${params.toString()}`);
  return response.data;
};

export const getItemById = async (id: number): Promise<Item> => {
  const response = await apiClient.get(`/items/${id}`);
  return response.data;
};

export const deleteItem = async (id: number): Promise<void> => {
  await apiClient.delete(`/items/${id}`);
};

export const createItem = async (
  data: CreateItemRequest
): Promise<Item> => {
  const response = await apiClient.post("/items", data);
  return response.data;
};

export const updateItem = async (
  id: number,
  data: UpdateItemRequest
): Promise<Item> => {
  const response = await apiClient.put(`/items/${id}`, data);
  return response.data;
};

