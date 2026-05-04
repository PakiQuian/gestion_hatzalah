import { Item } from "./item";
import { Headquarters } from "./headquarters";
import { Volunteer } from "./volunteer";
import { InventoryInstance } from "./inventoryInstance";

export type OrderStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "fulfilled"
  | "cancelled";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendiente",
  approved: "Aprobado",
  rejected: "Rechazado",
  fulfilled: "Cumplido",
  cancelled: "Cancelado",
};

export const ORDER_STATUS_COLOR: Record<
  OrderStatus,
  "default" | "primary" | "secondary" | "success" | "warning" | "danger"
> = {
  pending: "warning",
  approved: "primary",
  rejected: "danger",
  fulfilled: "success",
  cancelled: "default",
};

export type OrderFulfillment = {
  id: number;
  orderLineFK: number;
  inventoryInstanceFK: number;
  quantityTransferred: number;
  createdByUserFK?: number | null;
  createdAt: string;
  inventoryInstance?: InventoryInstance;
};

export type OrderLine = {
  id: number;
  orderFK: number;
  itemFK: number;
  requestedQuantity: number;
  unitOfMeasureSnapshot: string;
  createdAt: string;
  updatedAt: string;
  item?: Item;
  fulfillments?: OrderFulfillment[];
};

export type Order = {
  id: number;
  requesterVolunteerFK: number;
  sourceHeadquarterFK: number;
  destinationVolunteerFK: number;
  status: OrderStatus;
  requestedAt: string;
  decidedAt?: string | null;
  decidedByUserFK?: number | null;
  decisionReason?: string | null;
  fulfilledAt?: string | null;
  fulfilledByUserFK?: number | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  requesterVolunteer?: Volunteer;
  destinationVolunteer?: Volunteer;
  sourceHeadquarter?: Headquarters;
  lines?: OrderLine[];
};

export type CreateOrderLineInput = {
  itemFK: number;
  requestedQuantity: number;
};

export type CreateOrderInput = {
  sourceHeadquarterFK: number;
  destinationVolunteerFK?: number;
  notes?: string;
  lines: CreateOrderLineInput[];
};

export type FulfillmentAllocation = {
  orderLineFK: number;
  inventoryInstanceFK: number;
  quantity: number;
};

export type AvailabilityRow = {
  instanceFK: number;
  serialNumber: string;
  lotNumber: string;
  remainingQuantity?: number | null;
  status: string;
  expirationDate?: string | null;
};

export type AvailabilitySummary = {
  itemFK: number;
  headquarterFK: number;
  unitOfMeasure: string;
  totalRemaining: number;
  candidates: AvailabilityRow[];
};
