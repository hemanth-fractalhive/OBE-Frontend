import { useCallback, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import { fetchHierarchyTree } from '../../services/hierarchy.service';
import { listTeachers } from '../../services/users.service';
import type { Course } from '../../types/hierarchy';

function countFromTree(courses: Course[]) {
  let subjects = 0;
  let chapters = 0;
  let modules = 0;
  for (const course of courses) {
    for (const year of course.years) {
      for (const semester of year.semesters) {
        subjects += semester.subjects.length;
        for (const subject of semester.subjects) {
          chapters += subject.chapters.length;
          for (const chapter of subject.chapters) {
            modules += chapter.modules.length;
          }
        }
      }
    }
  }
  return { courses: courses.length, subjects, chapters, modules };
}

const SUMMARY_KEYS = [
  { key: 'courses', label: 'Courses' },
  { key: 'subjects', label: 'Subjects' },
  { key: 'chapters', label: 'Chapters' },
  { key: 'modules', label: 'Modules' },
  { key: 'teachers', label: 'Teachers' },
] as const;

export function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState<{
    courses: number;
    subjects: number;
    chapters: number;
    modules: number;
    teachers: number;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [tree, teachers] = await Promise.all([
        fetchHierarchyTree(),
        listTeachers(),
      ]);
      const fromTree = countFromTree(tree);
      setCounts({
        ...fromTree,
        teachers: teachers.length,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AdminLayout>
      <Box>
        <Typography variant="h4" fontWeight={600} gutterBottom>
          Welcome, {user?.name ?? 'Admin'}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Here's an overview of your OBE system.
        </Typography>

        {error && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : counts ? (
          <Grid container spacing={3}>
            {SUMMARY_KEYS.map(({ key, label }) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={key}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2" gutterBottom>
                      {label}
                    </Typography>
                    <Typography variant="h4" fontWeight={600}>
                      {counts[key]}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : null}
      </Box>
    </AdminLayout>
  );
}
