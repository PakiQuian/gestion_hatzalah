import {
  getEmergencies as apiGetEmergencies,
  getEmergencyById as apiGetEmergencyById,
  createEmergency as apiCreateEmergency,
  updateEmergency as apiUpdateEmergency,
  deleteEmergency as apiDeleteEmergency,
} from "@/api/emergencies";
import { Emergency, CreateEmergencyRequest, UpdateEmergencyRequest } from "@/types/emergency";

export const getEmergencies = async (): Promise<Emergency[]> => {
  return await apiGetEmergencies();
};

export const getEmergencyById = async (id: number): Promise<Emergency> => {
  return await apiGetEmergencyById(id);
};

export const createEmergency = async (
  data: CreateEmergencyRequest
): Promise<Emergency> => {
  return await apiCreateEmergency(data);
};

export const updateEmergency = async (
  id: number,
  data: UpdateEmergencyRequest
): Promise<Emergency> => {
  return await apiUpdateEmergency(id, data);
};

export const deleteEmergency = async (id: number): Promise<void> => {
  return await apiDeleteEmergency(id);
};
