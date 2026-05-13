import {
  getReports as apiGetReports,
  getReportById as apiGetReportById,
  getReportByReportNumber as apiGetReportByReportNumber,
  getReportByEmergencyId as apiGetReportByEmergencyId,
  getConsumptionLogsByReport as apiGetConsumptionLogsByReport,
} from "@/api/reports";
import { ConsumptionLog } from "@/types/consumptionLog";
import { Report } from "@/types/report";

export const getReports = async (startDate?: string, endDate?: string): Promise<Report[]> => {
  return await apiGetReports(startDate, endDate);
};

export const getReportById = async (id: number): Promise<Report> => {
  return await apiGetReportById(id);
};

export const getReportByReportNumber = async (
  reportNumber: string
): Promise<Report> => {
  return await apiGetReportByReportNumber(reportNumber);
};

export const getReportByEmergencyId = async (
  emergencyId: number
): Promise<Report> => {
  return await apiGetReportByEmergencyId(emergencyId);
};

export const getConsumptionLogsByReport = async (
  reportId: number
): Promise<ConsumptionLog[]> => {
  return await apiGetConsumptionLogsByReport(reportId);
};
