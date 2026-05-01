import { apiClient } from "@/config/apiClient";
import { Role } from "@/types/role";

export const getRoles = async (): Promise<Role[]> => {
  const response = await apiClient.get("/roles");
  return response.data;
};
