import { apiClient } from "@/config/apiClient";
import { ConsumptionLog } from "@/types/consumptionLog";
import { Report } from "@/types/report";

export const getReports = async (startDate?: string, endDate?: string): Promise<Report[]> => {
  const params = new URLSearchParams();
  if (startDate) {
    params.append("startDate", startDate);
  }
  if (endDate) {
    params.append("endDate", endDate);
  }
  const response = await apiClient.get(`/reports?${params.toString()}`);
  return response.data;
};

export const getReportById = async (id: number): Promise<Report> => {
  const response = await apiClient.get(`/reports/${id}`);
  return response.data;
};

export const getReportByReportNumber = async (reportNumber: string): Promise<Report> => {
  const response = await apiClient.get(`/reports/report-number/${reportNumber}`);
  return response.data;
};

export const getReportByEmergencyId = async (emergencyId: number): Promise<Report> => {
  const response = await apiClient.get(`/reports/emergency/${emergencyId}`);
  return response.data;
};

export const getConsumptionLogsByReport = async (
  reportId: number,
): Promise<ConsumptionLog[]> => {
  const response = await apiClient.get(`/reports/${reportId}/consumption-logs`);
  return response.data;
};
