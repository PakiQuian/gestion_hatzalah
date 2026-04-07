import {
  getHeadquarters as apiGetHeadquarters,
  createHeadquarters as apiCreateHeadquarters,
  deleteHeadquarters as apiDeleteHeadquarters,
} from "@/api/headquarters";
import { Headquarters } from "@/types/headquarters";

export const getHeadquarters = async (): Promise<Headquarters[]> => {
  return await apiGetHeadquarters();
};

export const createHeadquarters = async (data: {
  name: string;
  address: string;
}): Promise<Headquarters> => {
  return await apiCreateHeadquarters(data);
};

export const deleteHeadquarters = async (id: number): Promise<void> => {
  return await apiDeleteHeadquarters(id);
};

