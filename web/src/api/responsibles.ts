import { apiClient } from "@/config/apiClient";
import {
  ResponsibleHeadquarter,
  ResponsibleInstitution,
} from "@/types/responsible";

export const getHeadquarterResponsibles = async (
  headquarterId: number
): Promise<ResponsibleHeadquarter[]> => {
  const response = await apiClient.get(
    `/headquarters/${headquarterId}/responsibles`
  );
  return response.data;
};

export const addHeadquarterResponsible = async (
  headquarterId: number,
  userFK: number
): Promise<ResponsibleHeadquarter> => {
  const response = await apiClient.post(
    `/headquarters/${headquarterId}/responsibles`,
    { userFK }
  );
  return response.data;
};

export const removeHeadquarterResponsible = async (
  headquarterId: number,
  userFK: number
): Promise<void> => {
  await apiClient.delete(`/headquarters/${headquarterId}/responsibles/${userFK}`);
};

export const getInstitutionResponsibles = async (
  institutionId: number
): Promise<ResponsibleInstitution[]> => {
  const response = await apiClient.get(
    `/institutions/${institutionId}/responsibles`
  );
  return response.data;
};

export const addInstitutionResponsible = async (
  institutionId: number,
  userFK: number
): Promise<ResponsibleInstitution> => {
  const response = await apiClient.post(
    `/institutions/${institutionId}/responsibles`,
    { userFK }
  );
  return response.data;
};

export const removeInstitutionResponsible = async (
  institutionId: number,
  userFK: number
): Promise<void> => {
  await apiClient.delete(
    `/institutions/${institutionId}/responsibles/${userFK}`
  );
};
