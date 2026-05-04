import { Item } from "./item";
import { Headquarters } from "./headquarters";
import { Institution } from "./institution";
import { Volunteer } from "./volunteer";

export type InventoryInstance = {
  id: number;
  itemFK: number;
  lotNumber: string;
  serialNumber: string;
  expirationDate?: string;
  lastMaintenance?: string;
  nextMaintenance?: string;
  headquarterFK?: number;
  institutionFK?: number;
  volunteerFK?: number;
  status: string;
  remainingQuantity?: number | null;
  createdAt: string;
  updatedAt: string;
  item?: Item;
  headquarter?: Headquarters;
  institution?: Institution;
  volunteer?: Volunteer;
};

export type CreateInventoryInstanceRequest = {
  itemFK: number;
  lotNumber: string;
  serialNumber: string;
  expirationDate?: string;
  lastMaintenance?: string;
  nextMaintenance?: string;
  headquarterFK?: number;
  institutionFK?: number;
  volunteerFK?: number;
  status?: string;
  remainingQuantity?: number | null;
};

export type LowStockAggregate = {
  headquarterFK: number;
  headquarterName: string;
  itemFK: number;
  itemName: string;
  unitOfMeasure: string;
  lowStockThreshold: number;
  totalRemaining: number;
};

export type LowStockResponse = {
  backpackInstances: InventoryInstance[];
  headquarterStock: LowStockAggregate[];
};

