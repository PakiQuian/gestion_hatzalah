import {
  getUsers as apiGetUsers,
  getUserById as apiGetUserById,
  deleteUser as apiDeleteUser,
  createUserWithRole as apiCreateUserWithRole,
  updateUser as apiUpdateUser,
  CreateUserWithRoleRequest,
} from "@/api/users";
import { User, UserWithRoles } from "@/types/user";

export const getUsers = async (): Promise<UserWithRoles[]> => {
  return await apiGetUsers();
};

export const getUserById = async (id: number): Promise<User> => {
  return await apiGetUserById(id);
};

export const deleteUser = async (id: number): Promise<void> => {
  return await apiDeleteUser(id);
};

export const createUserWithRole = async (
  data: CreateUserWithRoleRequest
): Promise<User> => {
  return await apiCreateUserWithRole(data);
};

export const updateUser = async (
  id: number,
  data: { name: string; lastName: string; email: string }
): Promise<User> => {
  return await apiUpdateUser(id, data);
};
