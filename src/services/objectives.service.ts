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

export type BloomsLevel = 'L1' | 'L2' | 'L3' | 'L5' | 'L6';
export type ObjectiveStatus = 'DRAFT' | 'APPROVED';

export interface CreateObjectivePayload {
  text: string;
  bloomsLevel: BloomsLevel;
  status: ObjectiveStatus;
  moduleId: number;
}

export interface UpdateObjectivePayload {
  text?: string;
  bloomsLevel?: BloomsLevel;
  status?: ObjectiveStatus;
}

export function getObjectivesByModule(moduleId: number) {
  return api.get(`/api/objectives/module/${moduleId}`).then((res) => res.data);
}

export function createObjective(payload: CreateObjectivePayload) {
  return api.post('/api/objectives', payload).then((res) => res.data);
}

export function updateObjective(id: number, payload: UpdateObjectivePayload) {
  return api.patch(`/api/objectives/${id}`, payload).then((res) => res.data);
}

export function deleteObjective(id: number) {
  return api.delete(`/api/objectives/${id}`).then((res) => res.data);
}
