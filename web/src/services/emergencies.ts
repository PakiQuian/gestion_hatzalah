import {
  getEmergencies as apiGetEmergencies,
  getEmergencyById as apiGetEmergencyById,
  createEmergency as apiCreateEmergency,
  createEmergencyWithVolunteers as apiCreateEmergencyWithVolunteers,
  updateEmergency as apiUpdateEmergency,
  deleteEmergency as apiDeleteEmergency,
  getVolunteersByEmergency as apiGetVolunteersByEmergency,
} from "@/api/emergencies";
import {
  Emergency,
  CreateEmergencyRequest,
  CreateEmergencyWithVolunteersRequest,
  UpdateEmergencyRequest,
} from "@/types/emergency";
import { Volunteer } from "@/types/volunteer";

export const getEmergencies = async (search?: string): Promise<Emergency[]> => {
  return await apiGetEmergencies(search);
};

export const getEmergencyById = async (id: number): Promise<Emergency> => {
  return await apiGetEmergencyById(id);
};

export const createEmergency = async (
  data: CreateEmergencyRequest
): Promise<Emergency> => {
  return await apiCreateEmergency(data);
};

export const createEmergencyWithVolunteers = async (
  data: CreateEmergencyWithVolunteersRequest
): Promise<Emergency> => {
  return await apiCreateEmergencyWithVolunteers(data);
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

export const getVolunteersByEmergency = async (
  emergencyId: number
): Promise<Volunteer[]> => {
  return await apiGetVolunteersByEmergency(emergencyId);
};
