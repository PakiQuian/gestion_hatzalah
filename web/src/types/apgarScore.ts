export type ApgarScore = {
  id: number;
  reportFK: number;
  scoreMinute?: number;
  appearance?: number;
  pulse?: number;
  grimace?: number;
  activity?: number;
  respiration?: number;
  totalScore?: number;
  createdAt: string;
  updatedAt: string;
};
