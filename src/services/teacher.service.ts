import axios from 'axios';

const AUTH_TOKEN_KEY = 'auth_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface AssignedSubject {
  id: number;
  name: string;
  code: string;
}

export function getAssignedSubjects(): Promise<AssignedSubject[]> {
  return api.get<AssignedSubject[]>('/api/teacher/assigned-subjects').then((res) => res.data);
}
