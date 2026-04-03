export type Emergency = {
  id: number;
  address: string;
  dateTime: string;
  reportFK?: number;
  triageLevel: number;
  patientName: string;
  patientLastName: string;
  patientAge: number;
  patientDNI: string;
  patientSex: string;
  patientPhone: string;
  callReason: string;
  arrivalDateTime?: string;
  endServiceDateTime?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateEmergencyRequest = {
  address: string;
  dateTime: string;
  reportFK?: number;
  triageLevel: number;
  patientName: string;
  patientLastName: string;
  patientAge: number;
  patientDNI: string;
  patientSex: string;
  patientPhone: string;
  callReason: string;
};

export type CreateEmergencyWithVolunteersRequest = {
  emergency: CreateEmergencyRequest;
  volunteerIds: number[];
};

export type UpdateEmergencyRequest = {
  address?: string;
  callReason?: string;
  triageLevel?: number;
  arrivalDateTime?: string;
  endServiceDateTime?: string;
  patientName?: string;
  patientLastName?: string;
  patientAge?: number;
  patientDNI?: string;
  patientSex?: string;
  patientPhone?: string;
};
