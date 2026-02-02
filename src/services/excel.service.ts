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

export interface UploadHierarchyExcelResponse {
  message: string;
  rowsProcessed: number;
}

export function uploadHierarchyExcel(file: File): Promise<UploadHierarchyExcelResponse> {
  const formData = new FormData();
  formData.append('file', file);

  return api.post<UploadHierarchyExcelResponse>('/api/excel/upload', formData).then((res) => res.data);
}
