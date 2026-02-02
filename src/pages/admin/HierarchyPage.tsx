import { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import AddIcon from '@mui/icons-material/Add';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { AddNodeDialog } from '../../components/hierarchy/AddNodeDialog';
import type { AddNodeFormData } from '../../components/hierarchy/AddNodeDialog';
import type { NodeKind } from '../../components/hierarchy/HierarchyTree';
import type {
  Course,
  Year,
  Semester,
  Subject,
  Chapter,
  Module,
} from '../../types/hierarchy';
import {
  fetchHierarchyTree,
  createCourse,
  createYear,
  createSemester,
  createSubject,
  createChapter,
  createModule,
} from '../../services/hierarchy.service';

export function HierarchyPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedYearId, setSelectedYearId] = useState<number | null>(null);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addDialogChildKind, setAddDialogChildKind] = useState<NodeKind | null>(null);

  const loadTree = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHierarchyTree();
      setCourses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load hierarchy');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTree();
  }, [loadTree]);

  const treeCourses = courses ?? [];

  const selectedCourse = useMemo(
    () => treeCourses.find((c) => c.id === selectedCourseId) ?? null,
    [treeCourses, selectedCourseId]
  );
  const selectedYear = useMemo(
    () => selectedCourse?.years.find((y) => y.id === selectedYearId) ?? null,
    [selectedCourse, selectedYearId]
  );
  const selectedSemester = useMemo(
    () => selectedYear?.semesters.find((s) => s.id === selectedSemesterId) ?? null,
    [selectedYear, selectedSemesterId]
  );
  const selectedSubject = useMemo(
    () => selectedSemester?.subjects.find((s) => s.id === selectedSubjectId) ?? null,
    [selectedSemester, selectedSubjectId]
  );
  const selectedChapter = useMemo(
    () => selectedSubject?.chapters.find((c) => c.id === selectedChapterId) ?? null,
    [selectedSubject, selectedChapterId]
  );

  const years = selectedCourse?.years ?? [];
  const semesters = selectedYear?.semesters ?? [];
  const subjects = selectedSemester?.subjects ?? [];
  const chaptersList = selectedSubject?.chapters ?? [];
  const modulesList = selectedChapter?.modules ?? [];

  const setCourse = useCallback((id: number | null) => {
    setSelectedCourseId(id);
    setSelectedYearId(null);
    setSelectedSemesterId(null);
    setSelectedSubjectId(null);
    setSelectedChapterId(null);
  }, []);
  const setYear = useCallback((id: number | null) => {
    setSelectedYearId(id);
    setSelectedSemesterId(null);
    setSelectedSubjectId(null);
    setSelectedChapterId(null);
  }, []);
  const setSemester = useCallback((id: number | null) => {
    setSelectedSemesterId(id);
    setSelectedSubjectId(null);
    setSelectedChapterId(null);
  }, []);
  const setSubject = useCallback((id: number | null) => {
    setSelectedSubjectId(id);
    setSelectedChapterId(null);
  }, []);
  const setChapter = useCallback((id: number | null) => {
    setSelectedChapterId(id);
  }, []);

  const openAddDialog = useCallback((kind: NodeKind) => {
    setAddDialogChildKind(kind);
    setAddDialogOpen(true);
  }, []);

  const handleDialogClose = useCallback(() => {
    setAddDialogOpen(false);
    setAddDialogChildKind(null);
  }, []);

  const handleDialogSubmit = useCallback(
    async (data: AddNodeFormData) => {
      if (!addDialogChildKind) return;
      try {
        if (addDialogChildKind === 'course' && data.kind === 'course') {
          await createCourse({ name: data.name, code: data.code });
          handleDialogClose();
          await loadTree();
          return;
        }
        if (addDialogChildKind === 'year' && data.kind === 'year' && selectedCourseId != null) {
          await createYear({ name: data.name, courseId: selectedCourseId });
          handleDialogClose();
          await loadTree();
          return;
        }
        if (addDialogChildKind === 'semester' && data.kind === 'semester' && selectedYearId != null) {
          await createSemester({ name: data.name, yearId: selectedYearId });
          handleDialogClose();
          await loadTree();
          return;
        }
        if (addDialogChildKind === 'subject' && data.kind === 'subject' && selectedSemesterId != null) {
          await createSubject({
            name: data.name,
            code: data.code,
            credits: data.credits,
            totalHours: data.totalHours,
            semesterId: selectedSemesterId,
          });
          handleDialogClose();
          await loadTree();
          return;
        }
        if (addDialogChildKind === 'chapter' && data.kind === 'chapter' && selectedSubjectId != null) {
          await createChapter({
            name: data.name,
            ...(data.description != null ? { description: data.description } : {}),
            subjectId: selectedSubjectId,
          });
          handleDialogClose();
          await loadTree();
          return;
        }
        if (addDialogChildKind === 'module' && data.kind === 'module' && selectedChapterId != null) {
          await createModule({
            name: data.name,
            recommendedHours: data.recommendedHours,
            weightagePercent: data.weightagePercent,
            chapterId: selectedChapterId,
          });
          handleDialogClose();
          await loadTree();
          return;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create');
      }
    },
    [
      addDialogChildKind,
      selectedCourseId,
      selectedYearId,
      selectedSemesterId,
      selectedSubjectId,
      selectedChapterId,
      handleDialogClose,
      loadTree,
    ]
  );

  const canAddYear = selectedCourseId != null;
  const canAddSemester = selectedYearId != null;
  const canAddSubject = selectedSemesterId != null;
  const canAddChapter = selectedSubjectId != null;
  const canAddModule = selectedChapterId != null;

  if (loading) {
    return (
      <AdminLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      </AdminLayout>
    );
  }

  if (error && treeCourses.length === 0) {
    return (
      <AdminLayout>
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Typography color="text.secondary">Failed to load hierarchy. Try again.</Typography>
      </AdminLayout>
    );
  }

  const isEmpty = treeCourses.length === 0;
  if (isEmpty) {
    return (
      <AdminLayout>
        <Typography variant="h5" fontWeight={600} gutterBottom>
          Hierarchy
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 300,
            textAlign: 'center',
            px: 2,
          }}
        >
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            No hierarchy created yet. Start by creating your first course.
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => openAddDialog('course')}>
            Add Course
          </Button>
        </Box>
        {addDialogChildKind != null && (
          <AddNodeDialog
            open={addDialogOpen}
            onClose={handleDialogClose}
            nodeKind={addDialogChildKind}
            onSubmit={handleDialogSubmit}
          />
        )}
      </AdminLayout>
    );
  }

  function renderCard(
    key: NodeKind,
    label: string,
    contextLine: string | null,
    items: { id: number; label: string }[],
    selectedId: number | null,
    onSelect: (id: number) => void,
    addDisabled: boolean,
    addLabel: string
  ) {
    return (
      <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardHeader
          title={label}
          action={
            <Button
              size="small"
              startIcon={<AddIcon />}
              onClick={() => openAddDialog(key)}
              disabled={addDisabled}
            >
              {addLabel}
            </Button>
          }
          subheader={contextLine}
        />
        <CardContent sx={{ flex: 1, overflow: 'auto', pt: 0 }}>
          {items.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              {contextLine ? 'None' : 'Select parent above'}
            </Typography>
          ) : (
            <List dense disablePadding>
              {items.map((item) => (
                <ListItemButton
                  key={item.id}
                  selected={selectedId === item.id}
                  onClick={() => onSelect(item.id)}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    );
  }

  const breadcrumbItems: string[] = [];
  if (selectedCourse) breadcrumbItems.push(selectedCourse.name);
  if (selectedYear) breadcrumbItems.push(selectedYear.name);
  if (selectedSemester) breadcrumbItems.push(selectedSemester.name);
  if (selectedSubject) breadcrumbItems.push(selectedSubject.name);
  if (selectedChapter) breadcrumbItems.push(selectedChapter.name);

  return (
    <AdminLayout>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Hierarchy
      </Typography>
      {breadcrumbItems.length > 0 && (
        <Breadcrumbs sx={{ mb: 2 }} aria-label="breadcrumb">
          {breadcrumbItems.map((label, i) => (
            <Typography key={i} variant="body2" color="text.secondary">
              {label}
            </Typography>
          ))}
        </Breadcrumbs>
      )}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          {renderCard(
            'course',
            'Course',
            null,
            treeCourses.map((c) => ({ id: c.id, label: `${c.name} (${c.code})` })),
            selectedCourseId,
            (id) => setCourse(id),
            false,
            'Add Course'
          )}
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          {renderCard(
            'year',
            'Year',
            selectedCourse ? `Course: ${selectedCourse.name}` : null,
            years.map((y: Year) => ({ id: y.id, label: y.name })),
            selectedYearId,
            (id) => setYear(id),
            !canAddYear,
            'Add Year'
          )}
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          {renderCard(
            'semester',
            'Semester',
            selectedYear ? `Year: ${selectedYear.name}` : null,
            semesters.map((s: Semester) => ({ id: s.id, label: s.name })),
            selectedSemesterId,
            (id) => setSemester(id),
            !canAddSemester,
            'Add Semester'
          )}
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          {renderCard(
            'subject',
            'Subject',
            selectedSemester ? `Semester: ${selectedSemester.name}` : null,
            subjects.map((s: Subject) => ({ id: s.id, label: `${s.name} (${s.code})` })),
            selectedSubjectId,
            (id) => setSubject(id),
            !canAddSubject,
            'Add Subject'
          )}
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          {renderCard(
            'chapter',
            'Chapter',
            selectedSubject ? `Subject: ${selectedSubject.name}` : null,
            chaptersList.map((c: Chapter) => ({ id: c.id, label: c.name })),
            selectedChapterId,
            (id) => setChapter(id),
            !canAddChapter,
            'Add Chapter'
          )}
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          {renderCard(
            'module',
            'Module',
            selectedChapter ? `Chapter: ${selectedChapter.name}` : null,
            modulesList.map((m: Module) => ({
              id: m.id,
              label: `${m.name} (${m.weightagePercent}%)`,
            })),
            null,
            () => {},
            !canAddModule,
            'Add Module'
          )}
        </Grid>
      </Grid>

      {addDialogChildKind != null && (
        <AddNodeDialog
          open={addDialogOpen}
          onClose={handleDialogClose}
          nodeKind={addDialogChildKind}
          onSubmit={handleDialogSubmit}
        />
      )}
    </AdminLayout>
  );
}
