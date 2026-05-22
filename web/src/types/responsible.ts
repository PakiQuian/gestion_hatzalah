import { User } from "./user";

export type ResponsibleHeadquarter = {
  userFK: number;
  headquarterFK: number;
  createdAt: string;
  user?: User;
};

export type ResponsibleInstitution = {
  userFK: number;
  institutionFK: number;
  createdAt: string;
  user?: User;
};
