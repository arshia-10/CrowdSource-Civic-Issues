/// <reference types="vite/client" />

// API Error class for better error handling
export class APIError extends Error {
  status: number;
  body: any;
  
  constructor(message: string, status: number, body: any) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.body = body;
  }
}

// Constants
const API_BASE = import.meta.env.VITE_API_URL || '/api';
const DEFAULT_TIMEOUT = 10000; // 10 seconds
const MAX_RETRIES = 2;

// Helper function to add timeout to fetch
function fetchWithTimeout(url: string, options: RequestInit & { timeout?: number }) {
  const { timeout = DEFAULT_TIMEOUT, ...fetchOptions } = options;
  
  return Promise.race([
    fetch(url, fetchOptions),
    new Promise((_, reject) =>
      setTimeout(() => reject(new APIError('Request timeout', 408, null)), timeout)
    )
  ]) as Promise<Response>;
}

// Get CSRF token from cookie
function getCSRFToken(): string | null {
  const name = 'csrftoken=';
  const decodedCookie = decodeURIComponent(document.cookie);
  const cookieArray = decodedCookie.split(';');
  
  for (let cookie of cookieArray) {
    cookie = cookie.trimStart();
    if (cookie.indexOf(name) === 0) {
      return cookie.substring(name.length);
    }
  }
  return null;
}

// Main API fetch function with retries
async function apiFetch<T = any>(
  path: string,
  options: RequestInit & { 
    timeout?: number;
    retry?: boolean;
  } = {}
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers: Record<string, string> = {
    'Accept': 'application/json',
  };

  // Handle content type
  if (options.body) {
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
  }

  // Add JWT token if available
  const token = localStorage.getItem('access_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Add CSRF token for non-GET requests
  if (options.method && options.method !== 'GET') {
    const csrfToken = getCSRFToken();
    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }
  }

  // Merge with existing headers
  options.headers = { ...headers, ...options.headers };

  let lastError: APIError | null = null;
  const shouldRetry = options.retry !== false;
  const retries = shouldRetry ? MAX_RETRIES : 0;

  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetchWithTimeout(url, options);

      if (!res.ok) {
        const text = await res.text();
        let body: any = text;
        try { 
          body = JSON.parse(text); 
        } catch (e) {
          // If not JSON, use text as is
        }
        throw new APIError(
          body.detail || body.message || 'API request failed',
          res.status,
          body
        );
      }

      // Handle different response types
      if (res.status === 204) return null as T;
      
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        return res.json();
      }
      
      if (contentType.includes('multipart/form-data')) {
        return res.formData() as Promise<T>;
      }
      
      if (contentType.includes('application/octet-stream')) {
        return res.blob() as Promise<T>;
      }
      
      return res.text() as Promise<T>;
    } catch (error) {
      lastError = error instanceof APIError ? error : new APIError(
        error instanceof Error ? error.message : 'Network error',
        0,
        null
      );

      // Only retry on network errors or 5xx server errors
      if (!shouldRetry || 
          (lastError.status !== 0 && lastError.status < 500) || 
          i === retries) {
        throw lastError;
      }

      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }

  throw lastError;
}

// Type-safe API request creators
export function createGetRequest(init: RequestInit = {}) {
  return { ...init, method: 'GET' };
}

export function createPostRequest(body: any, init: RequestInit = {}) {
  return { ...init, method: 'POST', body };
}

export function createPutRequest(body: any, init: RequestInit = {}) {
  return { ...init, method: 'PUT', body };
}

export function createDeleteRequest(init: RequestInit = {}) {
  return { ...init, method: 'DELETE' };
}

export { API_BASE, apiFetch };
