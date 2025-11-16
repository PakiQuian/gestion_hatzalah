import {
  getItemCategories as apiGetItemCategories,
  getItemCategoryById as apiGetItemCategoryById,
  deleteItemCategory as apiDeleteItemCategory,
  createItemCategory as apiCreateItemCategory,
  updateItemCategory as apiUpdateItemCategory,
} from "@/api/itemCategories";
import { ItemCategory, CreateItemCategoryRequest, UpdateItemCategoryRequest } from "@/types/itemCategory";

export const getItemCategories = async (search?: string): Promise<ItemCategory[]> => {
  return await apiGetItemCategories(search);
};

export const getItemCategoryById = async (id: number): Promise<ItemCategory> => {
  return await apiGetItemCategoryById(id);
};

export const deleteItemCategory = async (id: number): Promise<void> => {
  return await apiDeleteItemCategory(id);
};

export const createItemCategory = async (
  data: CreateItemCategoryRequest
): Promise<ItemCategory> => {
  return await apiCreateItemCategory(data);
};

export const updateItemCategory = async (
  id: number,
  data: UpdateItemCategoryRequest
): Promise<ItemCategory> => {
  return await apiUpdateItemCategory(id, data);
};

