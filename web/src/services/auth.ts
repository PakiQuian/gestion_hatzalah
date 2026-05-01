import { User } from "@/types/user";
import { apiClient } from "@/config/apiClient";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
  roles: string[];
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export const login = async (
  email: string,
  password: string,
): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>(`login`, {
    email,
    password,
  });
  return response.data;
};

export const refreshToken = async (
  refreshToken: string,
): Promise<RefreshResponse> => {
  const response = await apiClient.post<RefreshResponse>(`refresh`, {
    refreshToken,
  });
  return response.data;
};

export const logout = async (accessToken: string): Promise<void> => {
  await apiClient.post(
    `logout`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
};
