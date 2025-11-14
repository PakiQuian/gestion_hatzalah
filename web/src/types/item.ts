import { ItemCategory } from "./itemCategory";

export type Item = {
  id: number;
  name: string;
  description: string;
  isTraceable: boolean;
  requiresMaintenance: boolean;
  maintenanceIntervalDays: number;
  itemCategoryFK: number;
  createdAt: string;
  updatedAt: string;
  itemCategory?: ItemCategory;
};

export type CreateItemRequest = {
  name: string;
  description: string;
  isTraceable: boolean;
  requiresMaintenance: boolean;
  maintenanceIntervalDays: number;
  itemCategoryFK: number;
};

export type UpdateItemRequest = {
  name: string;
  description: string;
  isTraceable: boolean;
  requiresMaintenance: boolean;
  maintenanceIntervalDays: number;
  itemCategoryFK: number;
};

