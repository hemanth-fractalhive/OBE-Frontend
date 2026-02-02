/**
 * Hierarchy types matching backend GET /api/hierarchy/tree response shape.
 * Dates are ISO strings in JSON.
 */

export interface Module {
  id: number;
  name: string;
  recommendedHours: number;
  weightagePercent: number;
  orderIndex: number | null;
  chapterId: number;
  createdAt: string;
  updatedAt: string;
}

export interface Chapter {
  id: number;
  name: string;
  description: string | null;
  orderIndex: number | null;
  subjectId: number;
  createdAt: string;
  updatedAt: string;
  modules: Module[];
}

export interface Subject {
  id: number;
  name: string;
  code: string;
  credits: number;
  totalHours: number;
  semesterId: number;
  createdAt: string;
  updatedAt: string;
  chapters: Chapter[];
}

export interface Semester {
  id: number;
  name: string;
  yearId: number;
  createdAt: string;
  updatedAt: string;
  subjects: Subject[];
}

export interface Year {
  id: number;
  name: string;
  courseId: number;
  createdAt: string;
  updatedAt: string;
  semesters: Semester[];
}

export interface Course {
  id: number;
  name: string;
  code: string;
  createdAt: string;
  updatedAt: string;
  years: Year[];
}

export type HierarchyNode =
  | Course
  | Year
  | Semester
  | Subject
  | Chapter
  | Module;
