import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { TeacherLayout } from '../../components/layout/TeacherLayout';
import { useAuth } from '../../hooks/useAuth';
import axios from 'axios';
import { getAssignedSubjects, type AssignedSubject } from '../../services/teacher.service';
import { fetchHierarchyTree } from '../../services/hierarchy.service';
import type { Course } from '../../types/hierarchy';

export type { AssignedSubject };

function countChaptersForAssignedSubjects(courses: Course[], assignedSubjectIds: number[]): number {
  const idSet = new Set(assignedSubjectIds);
  let count = 0;
  for (const course of courses) {
    for (const year of course.years) {
      for (const semester of year.semesters) {
        for (const subject of semester.subjects) {
          if (idSet.has(subject.id)) {
            count += subject.chapters.length;
          }
        }
      }
    }
  }
  return count;
}

export function TeacherDashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<AssignedSubject[]>([]);
  const [chapterCount, setChapterCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [subjectsData, tree] = await Promise.all([
        getAssignedSubjects(),
        fetchHierarchyTree(),
      ]);
      const subs = Array.isArray(subjectsData) ? subjectsData : [];
      setSubjects(subs);
      const ids = subs.map((s) => s.id);
      setChapterCount(countChaptersForAssignedSubjects(tree, ids));
    } catch (err) {
      setError(
        axios.isAxiosError(err) &&
          typeof err.response?.data === 'object' &&
          err.response?.data !== null &&
          'message' in err.response.data &&
          typeof (err.response.data as { message: string }).message === 'string'
          ? (err.response.data as { message: string }).message
          : 'Failed to load assigned subjects'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <TeacherLayout>
      <Box>
        <Typography variant="h4" fontWeight={600} gutterBottom>
          Welcome, {user?.name ?? 'Teacher'}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Your assigned subjects and quick actions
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
        ) : (
          <>
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2" gutterBottom>
                      Subjects
                    </Typography>
                    <Typography variant="h4" fontWeight={600}>
                      {subjects.length}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2" gutterBottom>
                      Chapters
                    </Typography>
                    <Typography variant="h4" fontWeight={600}>
                      {chapterCount ?? 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card
                  variant="outlined"
                  sx={{
                    height: '100%',
                    borderColor: 'primary.main',
                    borderWidth: 2,
                    bgcolor: 'action.hover',
                  }}
                >
                  <CardContent>
                    <Typography color="text.secondary" variant="body2" gutterBottom>
                      Quick action
                    </Typography>
                    <Button
                      component={Link}
                      to="/teacher/question-generation"
                      variant="contained"
                      startIcon={<AutoAwesomeIcon />}
                      fullWidth
                      sx={{ mt: 0.5 }}
                    >
                      Question Generation
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Your subjects
            </Typography>
            <Grid container spacing={3}>
              {subjects.map((subject) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={subject.id}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardActionArea
                      component={Link}
                      to={`/teacher/subject/${subject.id}`}
                      sx={{ height: '100%', display: 'block' }}
                    >
                      <CardContent>
                        <Typography color="text.secondary" variant="body2" gutterBottom>
                          {subject.code}
                        </Typography>
                        <Typography variant="h6" fontWeight={600}>
                          {subject.name}
                        </Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {!loading && subjects.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No subjects assigned yet.
              </Typography>
            )}
          </>
        )}
      </Box>
    </TeacherLayout>
  );
}
