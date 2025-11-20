export type VitalSign = {
  id: number;
  reportFK: number;
  recordTime: string;
  pulse?: number;
  ventilation?: number;
  avpuScale: string;
  glucose?: number;
  temperature?: number;
  skinCondition: string;
  pupilsCondition: string;
  createdAt: string;
  updatedAt: string;
};
