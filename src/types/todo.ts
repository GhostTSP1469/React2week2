export interface TodoItem {
  id: number;
  name: string;
  description: string;
  isCompleted: boolean;
  images?: string[];
}

export interface TodoState {
  items: TodoItem[];
  loading: boolean;
  error: string | null;
  currentTodo: TodoItem | null;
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
