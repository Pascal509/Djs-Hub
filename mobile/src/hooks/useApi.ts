import { useState } from 'react';
import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { API_URL } from '../config';

interface ApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

interface ApiResponse<T> extends ApiState<T> {
  execute: (config?: AxiosRequestConfig) => Promise<AxiosResponse<T> | undefined>;
  reset: () => void;
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    // Get token from storage (could be from Redux store)
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

function useApi<T>(url: string, method: string = 'get', initialData: T | null = null): ApiResponse<T> {
  const [state, setState] = useState<ApiState<T>>({
    data: initialData,
    isLoading: false,
    error: null,
  });

  const execute = async (config: AxiosRequestConfig = {}): Promise<AxiosResponse<T> | undefined> => {
    try {
      setState({ ...state, isLoading: true, error: null });
      
      const response = await api({
        url,
        method,
        ...config,
      });
      
      setState({
        data: response.data,
        isLoading: false,
        error: null,
      });
      
      return response;
    } catch (err) {
      const error = err as AxiosError;
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      
      setState({
        data: null,
        isLoading: false,
        error: errorMessage,
      });
    }
  };

  const reset = () => {
    setState({
      data: initialData,
      isLoading: false,
      error: null,
    });
  };

  return {
    ...state,
    execute,
    reset,
  };
}

export default useApi;