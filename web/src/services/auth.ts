import axios from 'axios';
import { User } from '@/types/user';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

// Use plain axios for auth endpoints (not the intercepted client)
export const login = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await axios.post<LoginResponse>(`${API_URL}/login`, {
    email,
    password,
  });
  return response.data;
};

export const refreshToken = async (refreshToken: string): Promise<RefreshResponse> => {
  const response = await axios.post<RefreshResponse>(`${API_URL}/refresh`, {
    refreshToken,
  });
  return response.data;
};

export const logout = async (accessToken: string): Promise<void> => {
  await axios.post(
    `${API_URL}/logout`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
};
