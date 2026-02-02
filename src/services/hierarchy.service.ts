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

// Payload types matching backend validation
export interface CreateCoursePayload {
  name: string;
  code: string;
}

export interface CreateYearPayload {
  name: string;
  courseId: number;
}

export interface CreateSemesterPayload {
  name: string;
  yearId: number;
}

export interface CreateSubjectPayload {
  name: string;
  code: string;
  credits: number;
  totalHours: number;
  semesterId: number;
}

export interface CreateChapterPayload {
  name: string;
  description?: string;
  subjectId: number;
}

export interface CreateModulePayload {
  name: string;
  recommendedHours: number;
  weightagePercent: number;
  chapterId: number;
}

export function fetchHierarchyTree() {
  return api.get('/api/hierarchy/tree').then((res) => res.data);
}

export interface SubjectOption {
  id: number;
  name: string;
  code: string;
}

export function getSubjects(): Promise<SubjectOption[]> {
  return api.get<SubjectOption[]>('/api/hierarchy/subjects').then((res) => res.data);
}

export function createCourse(payload: CreateCoursePayload) {
  return api.post('/api/hierarchy/courses', payload).then((res) => res.data);
}

export function createYear(payload: CreateYearPayload) {
  return api.post('/api/hierarchy/years', payload).then((res) => res.data);
}

export function createSemester(payload: CreateSemesterPayload) {
  return api.post('/api/hierarchy/semesters', payload).then((res) => res.data);
}

export function createSubject(payload: CreateSubjectPayload) {
  return api.post('/api/hierarchy/subjects', payload).then((res) => res.data);
}

export function createChapter(payload: CreateChapterPayload) {
  return api.post('/api/hierarchy/chapters', payload).then((res) => res.data);
}

export function createModule(payload: CreateModulePayload) {
  return api.post('/api/hierarchy/modules', payload).then((res) => res.data);
}
