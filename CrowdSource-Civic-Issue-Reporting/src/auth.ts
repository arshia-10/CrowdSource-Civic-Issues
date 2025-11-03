import { apiFetch, API_BASE } from './api';

type TokenResponse = { access: string; refresh: string };

async function register(username: string, email: string, password: string) {
  const res = await fetch(`${API_BASE}/api/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || 'Registration failed');
  }
  return res.json();
}

async function login(username: string, password: string) {
  const res = await fetch(`${API_BASE}/api/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error('Login failed');
  const data: TokenResponse = await res.json();
  localStorage.setItem('access_token', data.access);
  localStorage.setItem('refresh_token', data.refresh);
  return data;
}

async function refresh() {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) throw new Error('No refresh token');
  const res = await fetch(`${API_BASE}/api/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: refreshToken }),
  });
  if (!res.ok) throw new Error('Token refresh failed');
  const data: TokenResponse = await res.json();
  localStorage.setItem('access_token', data.access);
  return data;
}

async function logout() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

async function getProfile() {
  return apiFetch('/profile/');
}

interface ProfileUpdatePayload {
  username?: string;
  email?: string;
  password?: string;
  name?: string;
  phone?: string;
  aadhaar?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  pin_code?: string;
  occupation?: string;
  date_of_birth?: string;
  preferences?: {
    notifications: boolean;
    email_updates: boolean;
    sms_alerts: boolean;
    language: string;
    theme: string;
  };
}

async function updateProfile(payload: ProfileUpdatePayload) {
  // If password provided, backend RegisterSerializer will create/update password if implemented accordingly
  return apiFetch('/profile/', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export { register, login, refresh, logout, getProfile, updateProfile };
