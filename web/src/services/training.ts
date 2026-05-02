import {
  getTrainingPhases as apiGetPhases,
  getInTrainingVolunteers as apiGetInTraining,
  getVolunteerProgress as apiGetProgress,
  markPhaseComplete as apiMarkComplete,
  unmarkPhaseComplete as apiUnmark,
  promoteVolunteer as apiPromote,
  createPhase as apiCreatePhase,
  updatePhase as apiUpdatePhase,
  deletePhase as apiDeletePhase,
  reorderPhases as apiReorderPhases,
} from "@/api/training";
import {
  TrainingPhase,
  VolunteerProgressResponse,
  VolunteerWithProgress,
  TrainingProgress,
} from "@/types/training";

export const getTrainingPhases = (): Promise<TrainingPhase[]> => apiGetPhases();

export const getInTrainingVolunteers = (): Promise<VolunteerWithProgress[]> =>
  apiGetInTraining();

export const getVolunteerProgress = (
  volunteerId: number
): Promise<VolunteerProgressResponse> => apiGetProgress(volunteerId);

export const markPhaseComplete = (
  volunteerId: number,
  phaseId: number,
  notes?: string
): Promise<TrainingProgress> => apiMarkComplete(volunteerId, phaseId, notes);

export const unmarkPhaseComplete = (
  volunteerId: number,
  phaseId: number
): Promise<void> => apiUnmark(volunteerId, phaseId);

export const promoteVolunteer = (volunteerId: number): Promise<void> =>
  apiPromote(volunteerId);

export const createPhase = (data: {
  name: string;
  description: string;
  required: boolean;
}): Promise<TrainingPhase> => apiCreatePhase(data);

export const updatePhase = (
  id: number,
  data: { name: string; description: string; required: boolean }
): Promise<TrainingPhase> => apiUpdatePhase(id, data);

export const deletePhase = (id: number): Promise<void> => apiDeletePhase(id);

export const reorderPhases = (
  phases: { id: number; displayOrder: number }[]
): Promise<void> => apiReorderPhases(phases);
