import { VitalSign } from "./vitalSign";
import { Injury } from "./injury";
import { AppliedTreatment } from "./appliedTreatment";
import { GlasgowComaScale } from "./glasgowComaScale";
import { ApgarScore } from "./apgarScore";

export type Report = {
  id: number;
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
  createdAt: string;
  updatedAt: string;
  vitalSigns?: VitalSign[];
  injuries?: Injury[];
  appliedTreatments?: AppliedTreatment[];
  glasgowComaScales?: GlasgowComaScale[];
  apgarScores?: ApgarScore[];
};
