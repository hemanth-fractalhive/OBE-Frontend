import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { TeacherLayout } from '../../components/layout/TeacherLayout';
import { ReadOnlyHierarchyTree } from '../../components/teacher/ReadOnlyHierarchyTree';
import { ChapterUploadDialog } from '../../components/teacher/ChapterUploadDialog';
import { fetchHierarchyTree } from '../../services/hierarchy.service';
import type { Course, Subject, Chapter } from '../../types/hierarchy';

function findSubjectById(courses: Course[], subjectId: number): Subject | null {
  for (const course of courses) {
    for (const year of course.years) {
      for (const semester of year.semesters) {
        for (const subject of semester.subjects) {
          if (subject.id === subjectId) return subject;
        }
      }
    }
  }
  return null;
}

export function SubjectHierarchyPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHierarchy = useCallback(async () => {
    if (!id) return;
    const subjectIdNum = parseInt(id, 10);
    if (Number.isNaN(subjectIdNum)) {
      setError('Invalid subject ID');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const courses = await fetchHierarchyTree();
      const found = findSubjectById(courses, subjectIdNum);
      if (found) {
        setSubject(found);
      } else {
        setError('Subject not found');
      }
    } catch (err) {
      const message =
        axios.isAxiosError(err) && err.response?.data && typeof err.response.data === 'object' && 'message' in err.response.data && typeof (err.response.data as { message: string }).message === 'string'
          ? (err.response.data as { message: string }).message
          : err instanceof Error
            ? err.message
            : 'Failed to load hierarchy';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadHierarchy();
  }, [loadHierarchy]);

  const handleModuleSelect = useCallback(
    (moduleId: number) => {
      navigate(`/teacher/module/${moduleId}/objectives`);
    },
    [navigate]
  );

  const [uploadDialog, setUploadDialog] = useState<{ open: boolean; chapter: Chapter | null }>({
    open: false,
    chapter: null,
  });

  const handleChapterUploadClick = useCallback((chapter: Chapter) => {
    setUploadDialog({ open: true, chapter });
  }, []);

  const handleUploadDialogClose = useCallback(() => {
    setUploadDialog({ open: false, chapter: null });
  }, []);

  const handleUploadSuccess = useCallback(() => {
    setUploadDialog({ open: false, chapter: null });
  }, []);

  if (loading) {
    return (
      <TeacherLayout>
        <Box>
          <Button
            component={Link}
            to="/teacher"
            startIcon={<ArrowBackIcon />}
            sx={{ mb: 2 }}
          >
            Back to dashboard
          </Button>
          <Typography color="text.secondary">Loading hierarchy…</Typography>
        </Box>
      </TeacherLayout>
    );
  }

  if (error) {
    return (
      <TeacherLayout>
        <Box>
          <Button
            component={Link}
            to="/teacher"
            startIcon={<ArrowBackIcon />}
            sx={{ mb: 2 }}
          >
            Back to dashboard
          </Button>
          <Typography color="error">{error}</Typography>
        </Box>
      </TeacherLayout>
    );
  }

  if (!subject) {
    return null;
  }

  return (
    <TeacherLayout>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', minHeight: 400 }}>
        <Button
          component={Link}
          to="/teacher"
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 2, alignSelf: 'flex-start' }}
        >
          Back to dashboard
        </Button>
        <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
          {subject.name} ({subject.code})
        </Typography>
        <Box sx={{ flex: 1, minHeight: 0 }}>
          <ReadOnlyHierarchyTree
            subject={subject}
            onModuleSelect={handleModuleSelect}
            onChapterUpload={handleChapterUploadClick}
          />
        </Box>
      </Box>

      <ChapterUploadDialog
        open={uploadDialog.open}
        chapter={uploadDialog.chapter}
        onClose={handleUploadDialogClose}
        onSuccess={handleUploadSuccess}
      />
    </TeacherLayout>
  );
}
