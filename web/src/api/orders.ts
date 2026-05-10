import { apiClient } from "@/config/apiClient";
import {
  AvailabilitySummary,
  CreateOrderInput,
  FulfillmentAllocation,
  Order,
  OrderStatus,
} from "@/types/order";

export async function getOrders(params?: {
  status?: OrderStatus | "all";
  headquarterFK?: number;
}): Promise<Order[]> {
  const q = new URLSearchParams();
  if (params?.status && params.status !== "all") q.set("status", params.status);
  if (params?.headquarterFK) q.set("headquarterFK", String(params.headquarterFK));
  const qs = q.toString();
  const res = await apiClient.get(`/orders${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getMyOrders(): Promise<Order[]> {
  const res = await apiClient.get("/orders/my");
  return res.data;
}

export async function getOrderById(id: number): Promise<Order> {
  const res = await apiClient.get(`/orders/${id}`);
  return res.data;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const res = await apiClient.post("/orders", input);
  return res.data;
}

export async function approveOrder(id: number): Promise<void> {
  await apiClient.post(`/orders/${id}/approve`);
}

export async function rejectOrder(id: number, reason: string): Promise<void> {
  await apiClient.post(`/orders/${id}/reject`, { reason });
}

export async function fulfillOrder(
  id: number,
  allocations: FulfillmentAllocation[],
): Promise<void> {
  await apiClient.post(`/orders/${id}/fulfill`, { allocations });
}

export async function deliverOrder(id: number): Promise<Order> {
  const res = await apiClient.post(`/orders/${id}/deliver`);
  return res.data;
}

export async function getAvailability(
  headquarterFK: number,
  itemFK: number,
): Promise<AvailabilitySummary> {
  const res = await apiClient.get(
    `/headquarters/${headquarterFK}/availability?itemFK=${itemFK}`,
  );
  return res.data;
}
