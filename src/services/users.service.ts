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

export interface AssignedSubjectInfo {
  id: number;
  name: string;
  code: string;
}

export interface TeacherInfo {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  subjects: AssignedSubjectInfo[];
}

export interface CreateTeacherPayload {
  name: string;
  email: string;
  subjectId: number;
}

export function listTeachers(): Promise<TeacherInfo[]> {
  return api.get<TeacherInfo[]>('/api/users/teachers').then((res) => res.data);
}

export function createTeacher(payload: CreateTeacherPayload): Promise<TeacherInfo> {
  return api.post<TeacherInfo>('/api/users/teachers', payload).then((res) => res.data);
}
