import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as usersApi from '../../api/usersApi';
import type { User, CreateUserPayload, UpdateUserPayload } from '../../api/usersApi';

interface UsersState {
  items: User[];
  loading: boolean;
  error: string | null;
  currentUser: User | null;
}

const initialState: UsersState = {
  items: [],
  loading: false,
  error: null,
  currentUser: null,
};

// AsyncThunks
export const fetchAllUsers = createAsyncThunk(
  'users/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await usersApi.getAllUsers();
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при загрузке пользователей');
    }
  }
);

export const fetchUserById = createAsyncThunk(
  'users/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      return await usersApi.getUserById(id);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при загрузке пользователя');
    }
  }
);

export const createNewUser = createAsyncThunk(
  'users/create',
  async (payload: CreateUserPayload, { rejectWithValue }) => {
    try {
      return await usersApi.createUser(payload);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при создании пользователя');
    }
  }
);

export const updateExistingUser = createAsyncThunk(
  'users/update',
  async (payload: UpdateUserPayload, { rejectWithValue }) => {
    try {
      return await usersApi.updateUser(payload);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при обновлении пользователя');
    }
  }
);

export const deleteExistingUser = createAsyncThunk(
  'users/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await usersApi.deleteUser(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при удалении пользователя');
    }
  }
);

// Slice
const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentUser: (state, action) => {
      state.currentUser = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch All Users
    builder
      .addCase(fetchAllUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch User By ID
    builder
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = action.payload;
        state.error = null;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create User
    builder
      .addCase(createNewUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNewUser.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
        state.error = null;
      })
      .addCase(createNewUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update User
    builder
      .addCase(updateExistingUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExistingUser.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateExistingUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete User
    builder
      .addCase(deleteExistingUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExistingUser.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((item) => item.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteExistingUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setCurrentUser } = usersSlice.actions;
export default usersSlice.reducer;
