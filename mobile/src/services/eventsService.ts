import axios from 'axios';
import { API_URL } from '../config';
import { handleApiResponse, handleApiError } from '../utils/apiUtils';
import { Event } from '../redux/slices/eventsSlice';

// Type for creating a new event
export interface CreateEventData {
  name: string;
  date: string;
  budget: number;
  latitude: number;
  longitude: number;
  location?: string;
  description?: string;
  status?: 'OPEN' | 'BOOKED' | 'COMPLETED';
}

// Type for updating an event
export interface UpdateEventData {
  name?: string;
  date?: string;
  budget?: number;
  latitude?: number;
  longitude?: number;
  location?: string;
  description?: string;
  status?: 'OPEN' | 'BOOKED' | 'COMPLETED';
}

// Get all events
export const getAllEvents = async () => {
  try {
    const response = await axios.get(`${API_URL}/api/events`);
    return handleApiResponse<{ events: Event[] }>(response).events;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Get a single event by ID
export const getEventById = async (id: string) => {
  try {
    const response = await axios.get(`${API_URL}/api/events/${id}`);
    return handleApiResponse<{ event: Event }>(response).event;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Get events created by the current user (for organizers)
export const getMyEvents = async (token: string) => {
  try {
    const response = await axios.get(`${API_URL}/api/events/my-events`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleApiResponse<{ events: Event[] }>(response).events;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Create a new event
export const createEvent = async (eventData: CreateEventData, token: string) => {
  try {
    const response = await axios.post(`${API_URL}/api/events`, eventData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleApiResponse<{ event: Event }>(response).event;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Update an existing event
export const updateEvent = async (id: string, eventData: UpdateEventData, token: string) => {
  try {
    const response = await axios.patch(`${API_URL}/api/events/${id}`, eventData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleApiResponse<{ event: Event }>(response).event;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Delete an event
export const deleteEvent = async (id: string, token: string) => {
  try {
    await axios.delete(`${API_URL}/api/events/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return id;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Request to play at an event (for DJs)
export const requestToPlay = async (eventId: string, token: string) => {
  try {
    const response = await axios.post(`${API_URL}/api/events/${eventId}/request`, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleApiResponse<{ message: string }>(response).message;
  } catch (error) {
    throw handleApiError(error);
  }
};