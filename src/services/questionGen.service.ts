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

export interface QuestionObjectiveRef {
  id: number;
  objective: { id: number; text: string };
}

export interface QuestionItem {
  id: number;
  stem: string;
  options: string[] | null;
  correctAnswer: string | null;
  type: string;
  questionObjectives?: QuestionObjectiveRef[];
}

export function listQuestionsByModule(moduleId: number): Promise<QuestionItem[]> {
  return api
    .get<QuestionItem[]>(`/api/teacher/modules/${moduleId}/questions`)
    .then((res) => res.data);
}

export function generateQuestions(
  moduleId: number,
  numQuestions: number
): Promise<QuestionItem[]> {
  return api
    .post<QuestionItem[]>(`/api/teacher/modules/${moduleId}/generate-questions`, {
      numQuestions,
    })
    .then((res) => res.data);
}
