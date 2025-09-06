import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_URL } from '../../config';
import { handleApiError } from '../../utils/apiUtils';

export interface Event {
  id: string;
  name: string;
  date: string;
  budget: number;
  latitude: number;
  longitude: number;
  location?: string;
  description?: string;
  status: 'OPEN' | 'BOOKED' | 'COMPLETED';
  organizerId: string;
  organizer: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface EventsState {
  events: Event[];
  myEvents: Event[];
  isLoading: boolean;
  error: string | null;
}

const initialState: EventsState = {
  events: [],
  myEvents: [],
  isLoading: false,
  error: null,
};

// Async thunk for fetching all events
export const fetchEvents = createAsyncThunk(
  'events/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/api/events`);
      return response.data.data.events;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

// Async thunk for fetching user's events (for organizers)
export const fetchMyEvents = createAsyncThunk(
  'events/fetchMine',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { token: string } };
      const response = await axios.get(`${API_URL}/api/events/my-events`, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      return response.data.data.events;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

// Async thunk for creating a new event
export const createEvent = createAsyncThunk(
  'events/create',
  async (eventData: Omit<Event, 'id' | 'organizerId' | 'organizer' | 'createdAt' | 'updatedAt'>, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { token: string } };
      const response = await axios.post(`${API_URL}/api/events`, eventData, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      return response.data.data.event;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

// Async thunk for updating an event
export const updateEvent = createAsyncThunk(
  'events/update',
  async ({ id, eventData }: { id: string; eventData: Partial<Event> }, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { token: string } };
      const response = await axios.patch(`${API_URL}/api/events/${id}`, eventData, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      return response.data.data.event;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

// Async thunk for deleting an event
export const deleteEvent = createAsyncThunk(
  'events/delete',
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { token: string } };
      await axios.delete(`${API_URL}/api/events/${id}`, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      return id;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Fetch all events
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action: PayloadAction<Event[]>) => {
        state.isLoading = false;
        state.events = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch my events
    builder
      .addCase(fetchMyEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyEvents.fulfilled, (state, action: PayloadAction<Event[]>) => {
        state.isLoading = false;
        state.myEvents = action.payload;
      })
      .addCase(fetchMyEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create event
    builder
      .addCase(createEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action: PayloadAction<Event>) => {
        state.isLoading = false;
        state.myEvents.push(action.payload);
        state.events.push(action.payload);
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update event
    builder
      .addCase(updateEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateEvent.fulfilled, (state, action: PayloadAction<Event>) => {
        state.isLoading = false;
        const updatedEvent = action.payload;
        state.events = state.events.map(event => 
          event.id === updatedEvent.id ? updatedEvent : event
        );
        state.myEvents = state.myEvents.map(event => 
          event.id === updatedEvent.id ? updatedEvent : event
        );
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete event
    builder
      .addCase(deleteEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteEvent.fulfilled, (state, action: PayloadAction<string>) => {
        state.isLoading = false;
        const deletedEventId = action.payload;
        state.events = state.events.filter(event => event.id !== deletedEventId);
        state.myEvents = state.myEvents.filter(event => event.id !== deletedEventId);
      })
      .addCase(deleteEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export default eventsSlice.reducer;