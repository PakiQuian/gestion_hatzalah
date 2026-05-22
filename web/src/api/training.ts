import { apiClient } from "@/config/apiClient";
import {
  TrainingPhase,
  TrainingProgress,
  VolunteerProgressResponse,
  VolunteerWithProgress,
} from "@/types/training";

export const getTrainingPhases = async (): Promise<TrainingPhase[]> => {
  const response = await apiClient.get("/training/phases");
  return response.data;
};

export const getInTrainingVolunteers = async (): Promise<VolunteerWithProgress[]> => {
  const response = await apiClient.get("/training/volunteers");
  return response.data;
};

export const getVolunteerProgress = async (
  volunteerId: number
): Promise<VolunteerProgressResponse> => {
  const response = await apiClient.get(`/volunteers/${volunteerId}/training-progress`);
  return response.data;
};

export const markPhaseComplete = async (
  volunteerId: number,
  phaseId: number,
  notes?: string
): Promise<TrainingProgress> => {
  const response = await apiClient.post(`/volunteers/${volunteerId}/training-progress`, {
    phaseId,
    notes: notes ?? "",
  });
  return response.data;
};

export const unmarkPhaseComplete = async (
  volunteerId: number,
  phaseId: number
): Promise<void> => {
  await apiClient.delete(`/volunteers/${volunteerId}/training-progress/${phaseId}`);
};

export const promoteVolunteer = async (volunteerId: number): Promise<void> => {
  await apiClient.post(`/volunteers/${volunteerId}/promote`);
};

export const createPhase = async (data: {
  name: string;
  description: string;
  required: boolean;
}): Promise<TrainingPhase> => {
  const response = await apiClient.post("/training/phases", data);
  return response.data;
};

export const updatePhase = async (
  id: number,
  data: { name: string; description: string; required: boolean }
): Promise<TrainingPhase> => {
  const response = await apiClient.put(`/training/phases/${id}`, data);
  return response.data;
};

export const deletePhase = async (id: number): Promise<void> => {
  await apiClient.delete(`/training/phases/${id}`);
};

export const reorderPhases = async (
  phases: { id: number; displayOrder: number }[]
): Promise<void> => {
  await apiClient.put("/training/phases/reorder", { phases });
};
