import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as todoApi from '../../api/toDoApi';
import type { TodoItem, CreateTodoPayload, UpdateTodoPayload, AddImagePayload } from '../../api/toDoApi';

interface TodoState {
  items: TodoItem[];
  loading: boolean;
  error: string | null;
  currentTodo: TodoItem | null;
}

const initialState: TodoState = {
  items: [],
  loading: false,
  error: null,
  currentTodo: null,
};

// AsyncThunks
export const fetchAllTodos = createAsyncThunk(
  'todos/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await todoApi.getAllTodos();
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при загрузке todos');
    }
  }
);

export const fetchTodoById = createAsyncThunk(
  'todos/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      return await todoApi.getTodoById(id);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при загрузке todo');
    }
  }
);

export const createNewTodo = createAsyncThunk(
  'todos/create',
  async (payload: CreateTodoPayload, { rejectWithValue }) => {
    try {
      return await todoApi.createTodo(payload);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при создании todo');
    }
  }
);

export const updateExistingTodo = createAsyncThunk(
  'todos/update',
  async (payload: UpdateTodoPayload, { rejectWithValue }) => {
    try {
      return await todoApi.updateTodo(payload);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при обновлении todo');
    }
  }
);

export const deleteExistingTodo = createAsyncThunk(
  'todos/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await todoApi.deleteTodo(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при удалении todo');
    }
  }
);

export const uploadImage = createAsyncThunk(
  'todos/uploadImage',
  async (payload: AddImagePayload, { rejectWithValue }) => {
    try {
      return await todoApi.addImage(payload);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при загрузке изображения');
    }
  }
);

export const removeImage = createAsyncThunk(
  'todos/removeImage',
  async (imageId: string, { rejectWithValue }) => {
    try {
      await todoApi.deleteImage(imageId);
      return imageId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при удалении изображения');
    }
  }
);

// Slice
const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentTodo: (state, action) => {
      state.currentTodo = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch All Todos
    builder
      .addCase(fetchAllTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchAllTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Todo By ID
    builder
      .addCase(fetchTodoById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodoById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentTodo = action.payload;
        state.error = null;
      })
      .addCase(fetchTodoById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create Todo
    builder
      .addCase(createNewTodo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNewTodo.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
        state.error = null;
      })
      .addCase(createNewTodo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update Todo
    builder
      .addCase(updateExistingTodo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExistingTodo.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateExistingTodo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete Todo
    builder
      .addCase(deleteExistingTodo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExistingTodo.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((item) => item.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteExistingTodo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Upload Image
    builder
      .addCase(uploadImage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadImage.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(uploadImage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Remove Image
    builder
      .addCase(removeImage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeImage.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(removeImage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setCurrentTodo } = todoSlice.actions;
export default todoSlice.reducer;
