import { apiClient } from "@/config/apiClient";
import { Role } from "@/types/role";

export const getRoles = async (): Promise<Role[]> => {
  const response = await apiClient.get("/roles");
  return response.data;
};

export const getUserRoles = async (userId: number): Promise<Role[]> => {
  const response = await apiClient.get(`/users/${userId}/roles`);
  return response.data;
};

export const assignRole = async (userId: number, roleId: number): Promise<void> => {
  await apiClient.post(`/users/${userId}/roles`, { roleId });
};

export const removeRole = async (userId: number, roleId: number): Promise<void> => {
  await apiClient.delete(`/users/${userId}/roles/${roleId}`);
};
