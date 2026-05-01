import {
  getRoles as apiGetRoles,
  getUserRoles as apiGetUserRoles,
  assignRole as apiAssignRole,
  removeRole as apiRemoveRole,
} from "@/api/roles";
import { Role } from "@/types/role";

export const getRoles = async (): Promise<Role[]> => {
  return await apiGetRoles();
};

export const getUserRoles = async (userId: number): Promise<Role[]> => {
  return await apiGetUserRoles(userId);
};

export const assignRole = async (userId: number, roleId: number): Promise<void> => {
  return await apiAssignRole(userId, roleId);
};

export const removeRole = async (userId: number, roleId: number): Promise<void> => {
  return await apiRemoveRole(userId, roleId);
};
