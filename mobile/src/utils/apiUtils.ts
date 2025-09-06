import axios, { AxiosError, AxiosResponse } from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/slices/authSlice';

// Types for API responses
export interface ApiResponse<T> {
  status: string;
  data: T;
  message?: string;
}

export interface ApiError {
  status: string;
  message: string;
  errors?: Record<string, string[]>;
}

// Function to handle API success responses
export const handleApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  return response.data.data;
};

// Function to handle API errors
export const handleApiError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiError>;
    
    // Handle 401 Unauthorized errors (token expired or invalid)
    if (axiosError.response?.status === 401) {
      // Logout user if token is invalid
      store.dispatch(logout());
    }
    
    // Extract error message from response if available
    const errorMessage = axiosError.response?.data?.message || 
                         axiosError.message || 
                         'An error occurred';
    
    throw new Error(errorMessage);
  }
  
  // For non-Axios errors
  throw new Error('An unexpected error occurred');
};

// Function to set auth token in axios headers
export const setAuthToken = (token: string | null): void => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }
};