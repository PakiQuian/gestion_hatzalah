import {
  getItems as apiGetItems,
  getItemById as apiGetItemById,
  deleteItem as apiDeleteItem,
  createItem as apiCreateItem,
  updateItem as apiUpdateItem,
} from "@/api/items";
import { Item, CreateItemRequest, UpdateItemRequest } from "@/types/item";

export const getItems = async (search?: string): Promise<Item[]> => {
  return await apiGetItems(search);
};

export const getItemById = async (id: number): Promise<Item> => {
  return await apiGetItemById(id);
};

export const deleteItem = async (id: number): Promise<void> => {
  return await apiDeleteItem(id);
};

export const createItem = async (
  data: CreateItemRequest
): Promise<Item> => {
  return await apiCreateItem(data);
};

export const updateItem = async (
  id: number,
  data: UpdateItemRequest
): Promise<Item> => {
  return await apiUpdateItem(id, data);
};

