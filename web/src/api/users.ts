import { apiClient } from "@/config/apiClient";
import { User, UserWithRoles } from "@/types/user";

export type CreateUserWithRoleRequest = {
  email: string;
  password: string;
  name: string;
  lastName: string;
  roleIds: number[];
  volunteerNumber?: string;
  entryDate?: string;
  isInTraining?: boolean;
};

export const createUserWithRole = async (
  data: CreateUserWithRoleRequest
): Promise<User> => {
  const response = await apiClient.post("/users/with-role", data);
  return response.data;
};

export const getUserById = async (id: number): Promise<User> => {
  const response = await apiClient.get(`/users/${id}`);
  return response.data;
};

export const getUsers = async (): Promise<UserWithRoles[]> => {
  const response = await apiClient.get("/users");
  return response.data;
};

export const deleteUser = async (id: number): Promise<void> => {
  await apiClient.delete(`/users/${id}`);
};

export const updateUser = async (
  id: number,
  data: { name: string; lastName: string; email: string }
): Promise<User> => {
  const response = await apiClient.put(`/users/${id}`, data);
  return response.data;
};
