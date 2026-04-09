// API utilities for interacting with the backend

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Trip {
  id: string;
  userId: string;
  date: number;
  duration: number;
  distance: number;
  riskScore: number;
  driverType: string;
  premium: number;
  features: any;
}

const CURRENT_USER_KEY = 'current_user';

export function getCurrentUser(): User | null {
  const userData = localStorage.getItem(CURRENT_USER_KEY);
  return userData ? JSON.parse(userData) : null;
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export async function registerUser(email: string, password: string, name: string): Promise<User> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Registration failed');
  }
  return res.json();
}

export async function loginUser(email: string, password: string): Promise<User> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Login failed');
  }
  return res.json();
}

export async function analyzeTrip(userId: string, sensorData: any[]): Promise<{ trip: Trip, analysis: any }> {
  const res = await fetch('/api/analyze-trip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, sensorData })
  });
  if (!res.ok) {
    throw new Error('Analysis failed');
  }
  return res.json();
}

export async function getUserTrips(userId: string): Promise<Trip[]> {
  const res = await fetch(`/api/users/${userId}/trips`);
  if (!res.ok) {
    throw new Error('Failed to fetch trips');
  }
  return res.json();
}

export async function getUserStats(userId: string) {
  const res = await fetch(`/api/users/${userId}/stats`);
  if (!res.ok) {
    throw new Error('Failed to fetch user stats');
  }
  return res.json();
}
