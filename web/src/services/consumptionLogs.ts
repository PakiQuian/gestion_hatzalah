import {
  getConsumptionLogs as apiGetConsumptionLogs,
  getConsumptionLogById as apiGetConsumptionLogById,
  createConsumptionLog as apiCreateConsumptionLog,
  deleteConsumptionLog as apiDeleteConsumptionLog,
} from "@/api/consumptionLogs";
import { ConsumptionLog, CreateConsumptionLogRequest } from "@/types/consumptionLog";

export const getConsumptionLogs = async (params?: {
  instance_fk?: number;
  volunteer_fk?: number;
  report_fk?: number;
  start_date?: string;
  end_date?: string;
}): Promise<ConsumptionLog[]> => {
  return await apiGetConsumptionLogs(params);
};

export const getConsumptionLogById = async (id: number): Promise<ConsumptionLog> => {
  return await apiGetConsumptionLogById(id);
};

export const createConsumptionLog = async (
  data: CreateConsumptionLogRequest
): Promise<ConsumptionLog> => {
  return await apiCreateConsumptionLog(data);
};

export const deleteConsumptionLog = async (id: number): Promise<void> => {
  return await apiDeleteConsumptionLog(id);
};
