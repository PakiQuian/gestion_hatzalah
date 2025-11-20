import {
  getVolunteers as apiGetVolunteers,
  getVolunteerById as apiGetVolunteerById,
  deleteVolunteer as apiDeleteVolunteer,
  createVolunteer as apiCreateVolunteer,
  createFullVolunteer as apiCreateFullVolunteer,
  updateVolunteer as apiUpdateVolunteer,
} from "@/api/volunteers";
import { Volunteer, CreateVolunteerRequest, UpdateVolunteerRequest } from "@/types/volunteer";
import { User } from "@/types/user";

export const getVolunteers = async (search?: string): Promise<Volunteer[]> => {
  return await apiGetVolunteers(search);
};

export const getVolunteerById = async (id: number): Promise<Volunteer> => {
  return await apiGetVolunteerById(id);
};

export const deleteVolunteer = async (id: number): Promise<void> => {
  return await apiDeleteVolunteer(id);
};

export const createVolunteer = async (
  volunteer: Omit<Volunteer, "id" | "volunteerNumber" | "status">
): Promise<Volunteer> => {
  return await apiCreateVolunteer(volunteer);
};

export const createFullVolunteer = async (
  data: CreateVolunteerRequest
): Promise<{ user: User; volunteer: Volunteer }> => {
  return await apiCreateFullVolunteer(data);
};

export const updateVolunteer = async (
  id: number,
  data: UpdateVolunteerRequest
): Promise<Volunteer> => {
  return await apiUpdateVolunteer(id, data);
};
