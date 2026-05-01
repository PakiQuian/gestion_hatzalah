import { apiClient } from "@/config/apiClient";
import { Volunteer, CreateVolunteerRequest, UpdateVolunteerRequest } from "@/types/volunteer";
import { User } from "@/types/user";

interface ApiError {
  response?: {
    status?: number;
    data?: {
      error?: string;
    };
  };
}

export const getVolunteers = async (search?: string): Promise<Volunteer[]> => {
  const params = new URLSearchParams();
  if (search) {
    params.append("search", search);
  }
  const response = await apiClient.get(`/volunteers?${params.toString()}`);
  return response.data;
};

export const getVolunteerById = async (id: number): Promise<Volunteer> => {
  const response = await apiClient.get(`/volunteers/${id}`);
  return response.data;
};

export const getVolunteerByUserFK = async (userFK: number): Promise<Volunteer | null> => {
  try {
    const response = await apiClient.get(`/volunteers/user/${userFK}`);
    return response.data;
  } catch (error: unknown) {
    // Return null if volunteer not found (404) or other errors
    const apiError = error as ApiError;
    if (apiError.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

export const deleteVolunteer = async (id: number): Promise<void> => {
  await apiClient.delete(`/volunteers/${id}`);
};

export const createVolunteer = async (
  volunteer: Omit<Volunteer, "id" | "volunteerNumber" | "status">
): Promise<Volunteer> => {
  const response = await apiClient.post("/volunteers", volunteer);
  return response.data;
};

export const createVolunteerRecord = async (data: {
  userFK: number;
  volunteerNumber: string;
  entryDate: string;
}): Promise<Volunteer> => {
  const response = await apiClient.post("/volunteers", data);
  return response.data;
};

export const createFullVolunteer = async (
  data: CreateVolunteerRequest
): Promise<{ user: User; volunteer: Volunteer }> => {
  const response = await apiClient.post("/volunteers/full", data);
  return response.data;
};

export const updateVolunteer = async (
  id: number,
  data: UpdateVolunteerRequest
): Promise<Volunteer> => {
  const response = await apiClient.put(`/volunteers/${id}`, data);
  return response.data;
};
