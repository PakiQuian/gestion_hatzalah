import { User } from "./user";

export type Volunteer = {
  id: number;
  volunteerNumber: string;
  userFK: number;
  entryDate: string;
  status: "active" | "in_training";
  createdAt: string;
  updatedAt: string;
  user?: User;
};

export type CreateVolunteerRequest = {
  user: {
    email: string;
    password: string;
    name: string;
    lastName: string;
  };
  volunteer: {
    volunteerNumber: string;
    entryDate: string;
  };
};

export type UpdateVolunteerRequest = {
  volunteerNumber: string;
  entryDate: string;
};
