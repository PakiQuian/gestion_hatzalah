import { VitalSign } from "./vitalSign";
import { Injury } from "./injury";
import { AppliedTreatment } from "./appliedTreatment";
import { GlasgowComaScale } from "./glasgowComaScale";
import { ApgarScore } from "./apgarScore";
import { Volunteer } from "./volunteer";

export type Report = {
  id: number;
  emergencyFK?: number;
  reporterVolunteerFK?: number | null;
  reportNumber: string;
  generalImpression: string;
  mainComplaint: string;
  allergies: string;
  pastHistory: string;
  currentMedications: string;
  lastIntake: string;
  priorEvents: string;
  transferMade: string;
  transferDestination: string;
  ambulancePresent: string;
  refusalOfCare: string;
  generalObservations: string;
  /** Present when a patient/family signature file was stored for this report. */
  signatureImagePath?: string | null;
  insumosCompletionStatus?: string | null;
  insumosCompletedAt?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  reporterVolunteer?: Volunteer;
  vitalSigns?: VitalSign[];
  injuries?: Injury[];
  appliedTreatments?: AppliedTreatment[];
  glasgowComaScales?: GlasgowComaScale[];
  apgarScores?: ApgarScore[];
};
