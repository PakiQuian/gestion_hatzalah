import { apiClient } from "@/config/apiClient";
import { ConsumptionLog, CreateConsumptionLogRequest } from "@/types/consumptionLog";

export const getConsumptionLogs = async (params?: {
  instance_fk?: number;
  volunteer_fk?: number;
  report_fk?: number;
  start_date?: string;
  end_date?: string;
}): Promise<ConsumptionLog[]> => {
  const query = new URLSearchParams();
  if (params?.instance_fk) query.append("instance_fk", String(params.instance_fk));
  if (params?.volunteer_fk) query.append("volunteer_fk", String(params.volunteer_fk));
  if (params?.report_fk) query.append("report_fk", String(params.report_fk));
  if (params?.start_date) query.append("start_date", params.start_date);
  if (params?.end_date) query.append("end_date", params.end_date);
  const response = await apiClient.get(`/consumption-logs?${query.toString()}`);
  return response.data;
};

export const getConsumptionLogById = async (id: number): Promise<ConsumptionLog> => {
  const response = await apiClient.get(`/consumption-logs/${id}`);
  return response.data;
};

export const createConsumptionLog = async (
  data: CreateConsumptionLogRequest
): Promise<ConsumptionLog> => {
  const response = await apiClient.post("/consumption-logs", data);
  return response.data;
};

export const deleteConsumptionLog = async (id: number): Promise<void> => {
  await apiClient.delete(`/consumption-logs/${id}`);
};
