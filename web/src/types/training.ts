import { Volunteer } from "./volunteer";
import { User } from "./user";

export type TrainingPhase = {
  id: number;
  name: string;
  description: string;
  displayOrder: number;
  required: boolean;
};

export type TrainingProgress = {
  id: number;
  volunteerFK: number;
  phaseFK: number;
  completedAt: string;
  notes: string;
  completedByFK: number;
  phase?: TrainingPhase;
  completedBy?: User;
};

export type VolunteerProgressResponse = {
  phases: TrainingPhase[];
  progress: TrainingProgress[];
  total: number;
  completed: number;
  canPromote: boolean;
};

export type VolunteerWithProgress = Volunteer & {
  completed: number;
  total: number;
};
