import {
  getHeadquarters as apiGetHeadquarters,
  getHeadquarterById as apiGetHeadquarterById,
  createHeadquarters as apiCreateHeadquarters,
  updateHeadquarters as apiUpdateHeadquarters,
  deleteHeadquarters as apiDeleteHeadquarters,
} from "@/api/headquarters";
import { Headquarters } from "@/types/headquarters";

export const getHeadquarters = async (): Promise<Headquarters[]> => {
  return await apiGetHeadquarters();
};

export const getHeadquarterById = async (id: number): Promise<Headquarters> => {
  return await apiGetHeadquarterById(id);
};

export const createHeadquarters = async (data: {
  name: string;
  address: string;
}): Promise<Headquarters> => {
  return await apiCreateHeadquarters(data);
};

export const updateHeadquarters = async (
  id: number,
  data: { name: string; address: string }
): Promise<Headquarters> => {
  return await apiUpdateHeadquarters(id, data);
};

export const deleteHeadquarters = async (id: number): Promise<void> => {
  return await apiDeleteHeadquarters(id);
};

