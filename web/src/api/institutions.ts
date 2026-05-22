import { apiClient } from "@/config/apiClient";
import { Institution } from "@/types/institution";

export const getInstitutions = async (): Promise<Institution[]> => {
  const response = await apiClient.get("/institutions");
  return response.data;
};

export const getInstitutionById = async (id: number): Promise<Institution> => {
  const response = await apiClient.get(`/institutions/${id}`);
  return response.data;
};

export const updateInstitution = async (
  id: number,
  data: { name: string; address: string; phone: string }
): Promise<Institution> => {
  const response = await apiClient.put(`/institutions/${id}`, data);
  return response.data;
};

export const createInstitution = async (data: {
  name: string;
  address: string;
  phone: string;
}): Promise<Institution> => {
  const response = await apiClient.post("/institutions", data);
  return response.data;
};

export const deleteInstitution = async (id: number): Promise<void> => {
  await apiClient.delete(`/institutions/${id}`);
};

