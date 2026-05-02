import {
  getInstitutions as apiGetInstitutions,
  getInstitutionById as apiGetInstitutionById,
  createInstitution as apiCreateInstitution,
  updateInstitution as apiUpdateInstitution,
  deleteInstitution as apiDeleteInstitution,
} from "@/api/institutions";
import { Institution } from "@/types/institution";

export const getInstitutions = async (): Promise<Institution[]> => {
  return await apiGetInstitutions();
};

export const createInstitution = async (data: {
  name: string;
  address: string;
  phone: string;
}): Promise<Institution> => {
  return await apiCreateInstitution(data);
};

export const getInstitutionById = async (id: number): Promise<Institution> => {
  return await apiGetInstitutionById(id);
};

export const updateInstitution = async (
  id: number,
  data: { name: string; address: string; phone: string }
): Promise<Institution> => {
  return await apiUpdateInstitution(id, data);
};

export const deleteInstitution = async (id: number): Promise<void> => {
  return await apiDeleteInstitution(id);
};

