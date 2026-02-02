import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminLayout } from '../components/layout/AdminLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { HierarchyPage } from '../pages/admin/HierarchyPage';
import { ExcelUploadPage } from '../pages/admin/ExcelUploadPage';
import { TeachersPage } from '../pages/admin/TeachersPage';
import { TeacherDashboard } from '../pages/teacher/TeacherDashboard';
import { SubjectHierarchyPage } from '../pages/teacher/SubjectHierarchyPage';
import { ModuleObjectivesPage } from '../pages/teacher/ModuleObjectivesPage';
import { QuestionGenerationPage } from '../pages/teacher/QuestionGenerationPage';
import { TeacherLayout } from '../components/layout/TeacherLayout';
import { useAuth } from '../hooks/useAuth';

function HomeRedirect() {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'TEACHER') return <Navigate to="/teacher" replace />;
  return <Navigate to="/login" replace />;
}

function AdminLayoutWrapper() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}

function TeacherLayoutWrapper() {
  return (
    <TeacherLayout>
      <Outlet />
    </TeacherLayout>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<AdminLayoutWrapper />}>
          <Route index element={<AdminDashboard />} />
          <Route path="hierarchy" element={<HierarchyPage />} />
          <Route path="excel" element={<ExcelUploadPage />} />
          <Route path="teachers" element={<TeachersPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
      <Route path="/teacher" element={<ProtectedRoute allowedRoles={['TEACHER']} />}>
        <Route element={<TeacherLayoutWrapper />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="question-generation" element={<QuestionGenerationPage />} />
          <Route path="subject/:id" element={<SubjectHierarchyPage />} />
          <Route path="module/:moduleId/objectives" element={<ModuleObjectivesPage />} />
          <Route path="*" element={<Navigate to="/teacher" replace />} />
        </Route>
      </Route>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
