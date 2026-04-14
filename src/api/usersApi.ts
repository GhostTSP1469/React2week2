import axios from 'axios';

const API_URL = 'http://37.27.29.18:8001/api/users';

const axiosInstance = axios.create({
  baseURL: API_URL,
});

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

export interface UpdateUserPayload {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

// GET ALL
export const getAllUsers = async (): Promise<User[]> => {
  const response = await axiosInstance.get<User[]>('/');
  return response.data;
};

// GET BY ID
export const getUserById = async (id: number): Promise<User> => {
  const response = await axiosInstance.get<User>(`/${id}`);
  return response.data;
};

// CREATE
export const createUser = async (payload: CreateUserPayload): Promise<User> => {
  const response = await axiosInstance.post<User>('/', payload);
  return response.data;
};

// UPDATE
export const updateUser = async (payload: UpdateUserPayload): Promise<User> => {
  const response = await axiosInstance.put<User>('/', payload);
  return response.data;
};

// DELETE
export const deleteUser = async (id: number): Promise<void> => {
  await axiosInstance.delete('/', {
    params: { id },
  });
};
