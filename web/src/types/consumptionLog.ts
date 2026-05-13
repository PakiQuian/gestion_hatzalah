import { InventoryInstance } from "./inventoryInstance";
import { Volunteer } from "./volunteer";

export type ConsumptionLog = {
  id: number;
  instanceFK: number;
  volunteerFK: number;
  reportFK: number;
  consumptionDate: string;
  quantityConsumed?: number | null;
  quantityUnit?: string | null;
  createdAt: string;
  updatedAt: string;
  instance?: InventoryInstance;
  volunteer?: Volunteer;
};
