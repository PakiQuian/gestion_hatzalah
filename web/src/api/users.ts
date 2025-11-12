import { apiClient } from "@/config/apiClient";
import { User } from "@/types/user";

export const updateUser = async (
  id: number,
  data: { name: string; lastName: string; email: string }
): Promise<User> => {
  const response = await apiClient.put(`/users/${id}`, data);
  return response.data;
};
