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

export interface ChapterContentResponse {
  id: number;
  chapterId: number;
  fileName: string;
  filePath: string;
  status: string;
  chapter?: { id: number; name: string };
}

export function uploadChapterContent(chapterId: number, file: File): Promise<ChapterContentResponse> {
  const formData = new FormData();
  formData.append('file', file);
  return api
    .post<ChapterContentResponse>(`/api/content/chapters/${chapterId}/content`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((res) => res.data);
}

export function getChapterContent(chapterId: number): Promise<ChapterContentResponse> {
  return api.get<ChapterContentResponse>(`/api/content/chapters/${chapterId}/content`).then((res) => res.data);
}
