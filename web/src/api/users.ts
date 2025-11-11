import axios from "axios";
import { User } from "@/types/user";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const updateUser = async (
  id: number,
  data: { name: string; lastName: string; email: string }
): Promise<User> => {
  const response = await apiClient.put(`/users/${id}`, data);
  return response.data;
};
