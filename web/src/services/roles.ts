import { getRoles as apiGetRoles } from "@/api/roles";
import { Role } from "@/types/role";

export const getRoles = async (): Promise<Role[]> => {
  return await apiGetRoles();
};
