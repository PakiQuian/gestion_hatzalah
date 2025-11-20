import { Volunteer } from "./volunteer";
import { Emergency } from "./emergency";

export type VolunteersXEmergency = {
  volunteerFK: number;
  emergencyFK: number;
  createdAt: string;
  volunteer?: Volunteer;
  emergency?: Emergency;
};

