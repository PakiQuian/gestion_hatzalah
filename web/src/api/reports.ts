import axios from "axios";
import { Report } from "@/types/report";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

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
