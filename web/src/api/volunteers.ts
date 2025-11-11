import axios from "axios";
import { Volunteer, CreateVolunteerRequest, UpdateVolunteerRequest } from "@/types/volunteer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getVolunteers = async (): Promise<Volunteer[]> => {
  const response = await apiClient.get("/volunteers");
  return response.data;
};

export const getVolunteerById = async (id: number): Promise<Volunteer> => {
  const response = await apiClient.get(`/volunteers/${id}`);
  return response.data;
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

export const createFullVolunteer = async (
  data: CreateVolunteerRequest
): Promise<{ user: any; volunteer: any }> => {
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
