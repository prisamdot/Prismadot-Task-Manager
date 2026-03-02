import type { Project, SortOption, Task, User } from '../types';
import { API_URL } from '../config/api';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type QueryValue = string | number | boolean | undefined | null;

interface RequestOptions extends Omit<RequestInit, 'method'> {
  method?: RequestMethod;
  query?: Record<string, QueryValue>;
}

const normalizeBaseUrl = (url: string) => url.replace(/\/$/, '');

const API_BASE_URL = normalizeBaseUrl(API_URL);

const buildQueryString = (query?: Record<string, QueryValue>) => {
  if (!query) {
    return '';
  }

  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    params.append(key, String(value));
  });

  const queryString = params.toString();

  return queryString ? `?${queryString}` : '';
};

// JSONP helper for CORS-restricted GET requests
const jsonpRequest = <T>(url: string): Promise<T> => {
  return new Promise((resolve, reject) => {
    const callbackName = `jsonp_callback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // @ts-ignore
    window[callbackName] = (data: T) => {
      // @ts-ignore
      delete window[callbackName];
      document.body.removeChild(script);
      resolve(data);
    };

    const script = document.createElement('script');
    script.src = `${url}${url.includes('?') ? '&' : '?'}callback=${callbackName}`;
    script.onerror = () => {
      // @ts-ignore
      delete window[callbackName];
      document.body.removeChild(script);
      reject(new Error('JSONP request failed'));
    };
    
    document.body.appendChild(script);
    
    // Timeout after 10 seconds
    setTimeout(() => {
      // @ts-ignore
      if (window[callbackName]) {
        // @ts-ignore
        delete window[callbackName];
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
        reject(new Error('JSONP request timed out'));
      }
    }, 10000);
  });
};

const request = async <T>(endpoint: string, options: RequestOptions = {}): Promise<T> => {
  const { method = 'GET', headers, query, ...rest } = options;
  const url = `${API_BASE_URL}${endpoint}${buildQueryString(query)}`;

  console.log('Making API request to:', url);

  // For GET requests, try CORS proxy first, then fall back to direct request
  if (method === 'GET') {
    try {
      // Use allorigins.win CORS proxy for GET requests
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
      console.log('Using CORS proxy:', proxyUrl);
      
      const response = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Proxy request failed with status ${response.status}`);
      }

      const proxyData = await response.json();
      console.log('Proxy response:', proxyData);
      
      if (proxyData.status && proxyData.status.http_code === 200 && proxyData.contents) {
        const data = JSON.parse(proxyData.contents);
        console.log('API response data:', data);
        return data as T;
      } else {
        throw new Error('Invalid proxy response');
      }
    } catch (proxyError) {
      console.error('Proxy request failed:', proxyError);
      // Fall back to direct request
      console.log('Falling back to direct request...');
    }
  }

  try {
    const response = await fetch(url, {
      method,
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      ...rest,
    });

    console.log('API response status:', response.status);

    if (!response.ok) {
      const message = await response.text();
      console.error('API error response:', message);
      throw new Error(message || `Request failed with status ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const data = await response.json();
    console.log('API response data:', data);
    return data as T;
  } catch (error) {
    console.error('API request failed:', error);
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Unable to connect to API server. Please check your internet connection and API server status.');
    }
    throw error;
  }
};

export interface TaskFilters {
  assigneeId?: number;
  projectId?: number;
  search?: string;
  sort?: SortOption;
}

export type ApiTaskStatus = 'BACKLOG' | 'IN_PROGRESS' | 'DONE';
export type ApiTaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface CreateTaskPayload {
  title: string;
  description?: string;
  dueDate?: string;
  status?: ApiTaskStatus;
  priority?: ApiTaskPriority;
  assigneeId: number;
  projectId: number;
}

export interface UpdateTaskPayload extends Partial<CreateTaskPayload> {}

export interface CreateProjectPayload {
  name: string;
}

export interface UpdateProjectPayload extends Partial<CreateProjectPayload> {}

export const api = {
  getUsers: () => request<User[]>('/users'),
  getProjects: () => request<Project[]>('/projects'),
  getTasks: (filters?: TaskFilters) =>
    request<Task[]>('/tasks', {
      query: filters ? (filters as Record<string, QueryValue>) : undefined,
    }),
  getTask: (id: number) => request<Task>(`/tasks/${id}`),
  createTask: (payload: CreateTaskPayload) =>
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTask: (id: number, payload: CreateTaskPayload) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  patchTask: (id: number, payload: UpdateTaskPayload) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteTask: (id: number) =>
    request<void>(`/tasks/${id}`, {
      method: 'DELETE',
    }),
  createProject: (payload: CreateProjectPayload) =>
    request<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProject: (id: number, payload: CreateProjectPayload) =>
    request<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteProject: (id: number) =>
    request<void>(`/projects/${id}`, {
      method: 'DELETE',
    }),
};
