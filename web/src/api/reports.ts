import { apiClient } from "@/config/apiClient";
import { Report } from "@/types/report";

export const getReports = async (): Promise<Report[]> => {
  const response = await apiClient.get("/reports");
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
