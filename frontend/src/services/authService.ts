import { api, setAccessToken, type User } from "./api";

type LoginCredentials = {
  email: string;
  password: string;
};

type RegisterData = {
  displayName: string;
  username: string;
  email: string;
  password: string;
};

type VerifyEmailData = {
  userId: string;
  verificationCode: string;
};

export const login = async (credentials: LoginCredentials): Promise<User> => {
  const response = await api.post<{ user: User; accessToken: string }>("/auth/login", credentials);
  setAccessToken(response.data.accessToken);
  return response.data.user;
};

export const register = async (data: RegisterData): Promise<{ userId: string; message: string }> => {
  const response = await api.post<{ userId: string; message: string }>("/auth/register", data);
  return response.data;
};

export const verifyEmail = async (data: VerifyEmailData): Promise<User> => {
  const response = await api.post<{ user: User; accessToken: string }>("/auth/verify-email", data);
  setAccessToken(response.data.accessToken);
  return response.data.user;
};

export const logout = async (): Promise<void> => {
  await api.post("/auth/logout");
  setAccessToken(null);
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<{ user: User }>("/auth/me");
  return response.data.user;
};

export const refreshSession = async (): Promise<User> => {
  const response = await api.post<{ user: User; accessToken: string }>("/auth/refresh");
  setAccessToken(response.data.accessToken);
  return response.data.user;
};

export type { User };
