import { getAuthToken } from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface FetchOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
}

export const apiFetch = async <T = any>(
  endpoint: string, 
  options: FetchOptions = {}
): Promise<T> => {
  try {
    const token = getAuthToken();
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    console.log(`🔄 API Request: ${options.method || 'GET'} ${API_URL}${endpoint}`);

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: options.method || 'GET',
      headers,
      ...(options.body && { body: JSON.stringify(options.body) }),
    });

    const data: T = await response.json();

    if (!response.ok) {
      console.error('❌ API Error:', data);
      throw new Error((data as any)?.message || `API Error: ${response.status}`);
    }

    console.log('✅ API Success:', data);
    return data;
  } catch (error: any) {
    console.error('🚨 Fetch Error:', error.message);
    throw error;
  }
};
