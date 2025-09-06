import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_URL } from '../../config';

export interface DjProfile {
  id: string;
  userId: string;
  user: {
    name: string;
    email: string;
  };
  genre: string;
  hourlyRate: number;
  bio?: string;
  yearsOfExperience?: number;
  portfolio?: string;
  profileImage?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  availabilityCalendar?: string;
}

interface DjProfilesState {
  djs: DjProfile[];
  filteredDjs: DjProfile[];
  isLoading: boolean;
  error: string | null;
  filters: {
    minPrice: number | null;
    maxPrice: number | null;
    genre: string | null;
  };
}

const initialState: DjProfilesState = {
  djs: [],
  filteredDjs: [],
  isLoading: false,
  error: null,
  filters: {
    minPrice: null,
    maxPrice: null,
    genre: null,
  },
};

// Async thunk for fetching DJ profiles
export const fetchDjProfiles = createAsyncThunk(
  'djProfiles/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/api/djs`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch DJ profiles');
    }
  }
);

const djProfilesSlice = createSlice({
  name: 'djProfiles',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<{
      minPrice?: number | null;
      maxPrice?: number | null;
      genre?: string | null;
    }>) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
      
      // Apply filters
      state.filteredDjs = state.djs.filter(dj => {
        // Filter by price range
        if (state.filters.minPrice !== null && dj.hourlyRate < state.filters.minPrice) {
          return false;
        }
        if (state.filters.maxPrice !== null && dj.hourlyRate > state.filters.maxPrice) {
          return false;
        }
        // Filter by genre
        if (state.filters.genre !== null && state.filters.genre !== '' && dj.genre !== state.filters.genre) {
          return false;
        }
        return true;
      });
    },
    clearFilters: (state) => {
      state.filters = {
        minPrice: null,
        maxPrice: null,
        genre: null,
      };
      state.filteredDjs = state.djs;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDjProfiles.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDjProfiles.fulfilled, (state, action: PayloadAction<DjProfile[]>) => {
        state.isLoading = false;
        state.djs = action.payload;
        state.filteredDjs = action.payload;
      })
      .addCase(fetchDjProfiles.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setFilters, clearFilters } = djProfilesSlice.actions;
export default djProfilesSlice.reducer;