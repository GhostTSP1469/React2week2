import axios from 'axios';

const API_URL = 'http://37.27.29.18:8001/api/to-dos';
const IMAGES_URL = 'http://37.27.29.18:8001/images/';

const axiosInstance = axios.create({
  baseURL: API_URL,
});

export interface TodoItem {
  id: number;
  name: string;
  description: string;
  isCompleted: boolean;
  images?: string[];
}

export interface CreateTodoPayload {
  name: string;
  description: string;
  files?: File[];
}

export interface UpdateTodoPayload {
  id: number;
  name: string;
  description: string;
  isCompleted: boolean;
}

export interface AddImagePayload {
  id: number;
  files: File[];
}

// 1) GET ALL
export const getAllTodos = async (): Promise<TodoItem[]> => {
  const response = await axiosInstance.get<TodoItem[]>('/');
  return response.data;
};

// 2) GET BY ID
export const getTodoById = async (id: number): Promise<TodoItem> => {
  const response = await axiosInstance.get<TodoItem>(`/${id}`);
  return response.data;
};

// 3) POST (ADD WITH IMAGE)
export const createTodo = async (payload: CreateTodoPayload): Promise<TodoItem> => {
  const formData = new FormData();
  formData.append('Name', payload.name);
  formData.append('Description', payload.description);
  
  if (payload.files) {
    payload.files.forEach(file => {
      formData.append('Images', file);
    });
  }

  const response = await axiosInstance.post<TodoItem>('/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// 4) PUT (UPDATE)
export const updateTodo = async (payload: UpdateTodoPayload): Promise<TodoItem> => {
  const response = await axiosInstance.put<TodoItem>('/', {
    id: payload.id,
    name: payload.name,
    description: payload.description,
    isCompleted: payload.isCompleted,
  });
  return response.data;
};

// 5) DELETE
export const deleteTodo = async (id: number): Promise<void> => {
  await axiosInstance.delete('/', {
    params: { id },
  });
};

// 6) ADD IMAGE
export const addImage = async (payload: AddImagePayload): Promise<TodoItem> => {
  const formData = new FormData();
  payload.files.forEach(file => {
    formData.append('Images', file);
  });

  const response = await axiosInstance.post<TodoItem>(`/${payload.id}/images`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// 7) DELETE IMAGE
export const deleteImage = async (imageId: string): Promise<void> => {
  await axiosInstance.delete(`/images/${imageId}`);
};

export { IMAGES_URL };
