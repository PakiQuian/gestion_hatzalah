import { apiClient } from "@/config/apiClient";
import { Institution } from "@/types/institution";

export const getInstitutions = async (): Promise<Institution[]> => {
  const response = await apiClient.get("/institutions");
  return response.data;
};

