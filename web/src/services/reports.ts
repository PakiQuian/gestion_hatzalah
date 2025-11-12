import {
  getReports as apiGetReports,
  getReportById as apiGetReportById,
  getReportByReportNumber as apiGetReportByReportNumber,
  getReportByEmergencyId as apiGetReportByEmergencyId,
} from "@/api/reports";
import { Report } from "@/types/report";

export const getReports = async (): Promise<Report[]> => {
  return await apiGetReports();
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
