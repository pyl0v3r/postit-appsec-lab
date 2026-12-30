import { handleAuthFailure } from './handleAuthFailure';

export async function getCurrentUser() {
  try {
    const user = await fetchUser();
    return user && user._id ? { userId: user._id, user } : null;
  } catch {
    return null;
  }
}
const API_BASE = 'http://localhost:5000/api';

export async function fetchUser() {
  const res = await fetch(`${API_BASE}/auth/me`, {
    credentials: 'include'
  });
  const data = await res.json();
  handleAuthFailure(res, data);
  return data;
}
