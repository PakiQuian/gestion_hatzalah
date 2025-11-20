import { getInstitutions as apiGetInstitutions } from "@/api/institutions";
import { Institution } from "@/types/institution";

export const getInstitutions = async (): Promise<Institution[]> => {
  return await apiGetInstitutions();
};

