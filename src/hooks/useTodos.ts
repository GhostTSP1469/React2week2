import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import {
  fetchAllTodos,
  fetchTodoById,
  createNewTodo,
  updateExistingTodo,
  deleteExistingTodo,
  uploadImage,
  removeImage,
  clearError,
} from '../redux/slices/todoSlice';
import type { CreateTodoPayload, UpdateTodoPayload, AddImagePayload } from '../api/toDoApi';

export const useTodos = () => {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((state: RootState) => state.todos);

  return {
    ...state,
    // Thunks
    fetchAllTodos: () => dispatch(fetchAllTodos()),
    fetchTodoById: (id: number) => dispatch(fetchTodoById(id)),
    createTodo: (payload: CreateTodoPayload) => dispatch(createNewTodo(payload)),
    updateTodo: (payload: UpdateTodoPayload) => dispatch(updateExistingTodo(payload)),
    deleteTodo: (id: number) => dispatch(deleteExistingTodo(id)),
    uploadImage: (payload: AddImagePayload) => dispatch(uploadImage(payload)),
    removeImage: (imageId: string) => dispatch(removeImage(imageId)),
    clearError: () => dispatch(clearError()),
  };
};
