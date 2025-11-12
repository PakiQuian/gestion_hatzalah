import axios from "axios";
import {
  Emergency,
  CreateEmergencyRequest,
  CreateEmergencyWithVolunteersRequest,
  UpdateEmergencyRequest,
} from "@/types/emergency";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getEmergencies = async (): Promise<Emergency[]> => {
  const response = await apiClient.get("/emergencies");
  return response.data;
};

export const getEmergencyById = async (id: number): Promise<Emergency> => {
  const response = await apiClient.get(`/emergencies/${id}`);
  return response.data;
};

export const createEmergency = async (
  data: CreateEmergencyRequest
): Promise<Emergency> => {
  const response = await apiClient.post("/emergencies", data);
  return response.data;
};

export const createEmergencyWithVolunteers = async (
  data: CreateEmergencyWithVolunteersRequest
): Promise<Emergency> => {
  const response = await apiClient.post("/emergencies/with-volunteers", data);
  return response.data;
};

export const updateEmergency = async (
  id: number,
  data: UpdateEmergencyRequest
): Promise<Emergency> => {
  const response = await apiClient.put(`/emergencies/${id}`, data);
  return response.data;
};

export const deleteEmergency = async (id: number): Promise<void> => {
  await apiClient.delete(`/emergencies/${id}`);
};

export const getVolunteersByEmergency = async (emergencyId: number) => {
  const response = await apiClient.get(
    `/emergencies/${emergencyId}/volunteers`
  );
  return response.data;
};
