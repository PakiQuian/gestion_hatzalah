import axios from 'axios';
import { User } from '@/types/user';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
// Ensure /api prefix is always present
// If API_URL is already /api or ends with /api, use it as is
// Otherwise, append /api to it
let BASE_URL: string;
if (API_URL === '/api' || API_URL.endsWith('/api')) {
  BASE_URL = API_URL;
} else if (API_URL.endsWith('/')) {
  BASE_URL = `${API_URL}api`;
} else {
  BASE_URL = `${API_URL}/api`;
}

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
  const response = await axios.post<LoginResponse>(`${BASE_URL}/login`, {
    email,
    password,
  });
  return response.data;
};

export const refreshToken = async (refreshToken: string): Promise<RefreshResponse> => {
  const response = await axios.post<RefreshResponse>(`${BASE_URL}/refresh`, {
    refreshToken,
  });
  return response.data;
};

export const logout = async (accessToken: string): Promise<void> => {
  await axios.post(
    `${BASE_URL}/logout`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
};
