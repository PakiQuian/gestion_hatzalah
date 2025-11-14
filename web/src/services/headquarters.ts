import { getHeadquarters as apiGetHeadquarters } from "@/api/headquarters";
import { Headquarters } from "@/types/headquarters";

export const getHeadquarters = async (): Promise<Headquarters[]> => {
  return await apiGetHeadquarters();
};

