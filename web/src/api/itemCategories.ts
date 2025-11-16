import { apiClient } from "@/config/apiClient";
import { ItemCategory, CreateItemCategoryRequest, UpdateItemCategoryRequest } from "@/types/itemCategory";

export const getItemCategories = async (search?: string): Promise<ItemCategory[]> => {
  const params = new URLSearchParams();
  if (search) {
    params.append("search", search);
  }
  const response = await apiClient.get(`/item-categories?${params.toString()}`);
  return response.data;
};

export const getItemCategoryById = async (id: number): Promise<ItemCategory> => {
  const response = await apiClient.get(`/item-categories/${id}`);
  return response.data;
};

export const deleteItemCategory = async (id: number): Promise<void> => {
  await apiClient.delete(`/item-categories/${id}`);
};

export const createItemCategory = async (
  data: CreateItemCategoryRequest
): Promise<ItemCategory> => {
  const response = await apiClient.post("/item-categories", data);
  return response.data;
};

export const updateItemCategory = async (
  id: number,
  data: UpdateItemCategoryRequest
): Promise<ItemCategory> => {
  const response = await apiClient.put(`/item-categories/${id}`, data);
  return response.data;
};

