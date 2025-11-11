import { updateUser as apiUpdateUser } from "@/api/users";
import { User } from "@/types/user";

export const updateUser = async (
  id: number,
  data: { name: string; lastName: string; email: string }
): Promise<User> => {
  return await apiUpdateUser(id, data);
};
