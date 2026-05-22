import { ItemCategory } from "./itemCategory";

export type TrackingMode =
  | "serialized_single"
  | "serialized_pack"
  | "serialized_volumetric"
  | "bulk";

export const TRACKING_MODE_LABELS: Record<TrackingMode, string> = {
  serialized_single: "Equipo individual (1 unidad por instancia)",
  serialized_pack: "Pack con dosis (ej. blíster de pastillas)",
  serialized_volumetric: "Volumétrico (ej. botella, frasco)",
  bulk: "A granel (ej. vendas, gasas)",
};

export type Item = {
  id: number;
  name: string;
  description: string;
  isTraceable: boolean;
  requiresMaintenance: boolean;
  maintenanceIntervalDays: number;
  itemCategoryFK: number;
  trackingMode: TrackingMode;
  unitOfMeasure: string;
  packSize?: number | null;
  containerUnit?: string | null;
  lowStockThreshold?: number | null;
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
  trackingMode: TrackingMode;
  unitOfMeasure: string;
  packSize?: number | null;
  containerUnit?: string | null;
  lowStockThreshold?: number | null;
};

export type UpdateItemRequest = CreateItemRequest;
