import { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Drawer from '@mui/material/Drawer';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { TeacherLayout } from '../../components/layout/TeacherLayout';
import { ObjectivesTable, type ObjectiveRow } from '../../components/teacher/ObjectivesTable';
import { ObjectiveFormDialog } from '../../components/teacher/ObjectiveFormDialog';
import {
  getObjectivesByModule,
  createObjective,
  updateObjective,
  deleteObjective,
} from '../../services/objectives.service';
import { getAssignedSubjects, type AssignedSubject } from '../../services/teacher.service';
import { fetchHierarchyTree } from '../../services/hierarchy.service';
import { generateQuestions, type QuestionItem } from '../../services/questionGen.service';
import type { Course, Subject, Chapter, Module } from '../../types/hierarchy';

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

export function QuestionGenerationPage() {
  const [subjects, setSubjects] = useState<AssignedSubject[]>([]);
  const [tree, setTree] = useState<Course[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);

  const [objectivesDrawerOpen, setObjectivesDrawerOpen] = useState(false);
  const [objectivesModuleId, setObjectivesModuleId] = useState<number | null>(null);
  const [objectives, setObjectives] = useState<ObjectiveRow[]>([]);
  const [objectivesLoading, setObjectivesLoading] = useState(false);
  const [objectivesError, setObjectivesError] = useState<string | null>(null);
  const [objectiveFormOpen, setObjectiveFormOpen] = useState(false);
  const [objectiveToEdit, setObjectiveToEdit] = useState<ObjectiveRow | null>(null);
  const [deleteObjectiveOpen, setDeleteObjectiveOpen] = useState(false);
  const [objectiveToDelete, setObjectiveToDelete] = useState<ObjectiveRow | null>(null);

  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [generateModuleId, setGenerateModuleId] = useState<number | null>(null);
  const [generateModuleName, setGenerateModuleName] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const [generatedQuestions, setGeneratedQuestions] = useState<QuestionItem[]>([]);
  const [generatedForModuleId, setGeneratedForModuleId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [subjectsData, treeData] = await Promise.all([
        getAssignedSubjects(),
        fetchHierarchyTree(),
      ]);
      setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
      setTree(treeData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selectedSubject = useMemo(() => {
    if (!tree || selectedSubjectId == null) return null;
    return findSubjectById(tree, selectedSubjectId);
  }, [tree, selectedSubjectId]);

  const chapters = selectedSubject?.chapters ?? [];
  const selectedChapter = useMemo(() => {
    if (!selectedChapterId || !chapters.length) return null;
    return chapters.find((c) => c.id === selectedChapterId) ?? null;
  }, [chapters, selectedChapterId]);
  const modules = selectedChapter?.modules ?? [];

  const loadObjectives = useCallback(async () => {
    if (objectivesModuleId == null) return;
    setObjectivesLoading(true);
    setObjectivesError(null);
    try {
      const data = await getObjectivesByModule(objectivesModuleId);
      setObjectives(Array.isArray(data) ? data : []);
    } catch (err) {
      setObjectivesError(err instanceof Error ? err.message : 'Failed to load objectives');
    } finally {
      setObjectivesLoading(false);
    }
  }, [objectivesModuleId]);

  useEffect(() => {
    if (objectivesDrawerOpen && objectivesModuleId != null) {
      loadObjectives();
    }
  }, [objectivesDrawerOpen, objectivesModuleId, loadObjectives]);

  const openObjectives = useCallback((moduleId: number) => {
    setObjectivesModuleId(moduleId);
    setObjectivesDrawerOpen(true);
  }, []);

  const closeObjectives = useCallback(() => {
    setObjectivesDrawerOpen(false);
    setObjectivesModuleId(null);
  }, []);

  const handleAddObjective = useCallback(() => {
    setObjectiveToEdit(null);
    setObjectiveFormOpen(true);
  }, []);

  const handleEditObjective = useCallback((obj: ObjectiveRow) => {
    setObjectiveToEdit(obj);
    setObjectiveFormOpen(true);
  }, []);

  const handleObjectiveFormClose = useCallback(() => {
    setObjectiveFormOpen(false);
    setObjectiveToEdit(null);
  }, []);

  const handleObjectiveFormSubmit = useCallback(
    async (data: {
      text: string;
      bloomsLevel: 'L1' | 'L2' | 'L3' | 'L5' | 'L6';
      status: 'DRAFT' | 'APPROVED';
    }) => {
      if (objectivesModuleId == null) return;
      try {
        if (objectiveToEdit) {
          await updateObjective(objectiveToEdit.id, data);
        } else {
          await createObjective({ ...data, moduleId: objectivesModuleId });
        }
        handleObjectiveFormClose();
        await loadObjectives();
      } catch (err) {
        setObjectivesError(err instanceof Error ? err.message : 'Failed to save');
      }
    },
    [objectivesModuleId, objectiveToEdit, handleObjectiveFormClose, loadObjectives]
  );

  const handleDeleteObjectiveClick = useCallback((obj: ObjectiveRow) => {
    setObjectiveToDelete(obj);
    setDeleteObjectiveOpen(true);
  }, []);

  const handleDeleteObjectiveClose = useCallback(() => {
    setDeleteObjectiveOpen(false);
    setObjectiveToDelete(null);
  }, []);

  const handleDeleteObjectiveConfirm = useCallback(async () => {
    if (objectiveToDelete == null) return;
    try {
      await deleteObjective(objectiveToDelete.id);
      handleDeleteObjectiveClose();
      await loadObjectives();
    } catch (err) {
      setObjectivesError(err instanceof Error ? err.message : 'Failed to delete');
    }
  }, [objectiveToDelete, handleDeleteObjectiveClose, loadObjectives]);

  const openGenerateDialog = useCallback((moduleId: number, moduleName: string) => {
    setGenerateModuleId(moduleId);
    setGenerateModuleName(moduleName);
    setNumQuestions(5);
    setGenerateError(null);
    setGenerateDialogOpen(true);
  }, []);

  const closeGenerateDialog = useCallback(() => {
    setGenerateDialogOpen(false);
    setGenerateModuleId(null);
    setGenerateModuleName('');
    setGenerateError(null);
  }, []);

  const handleGenerateSubmit = useCallback(async () => {
    if (generateModuleId == null) return;
    setGenerating(true);
    setGenerateError(null);
    try {
      const questions = await generateQuestions(generateModuleId, numQuestions);
      setGeneratedQuestions(questions);
      setGeneratedForModuleId(generateModuleId);
      closeGenerateDialog();
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'Failed to generate questions');
    } finally {
      setGenerating(false);
    }
  }, [generateModuleId, numQuestions, closeGenerateDialog]);

  return (
    <TeacherLayout>
      <Box>
        <Typography variant="h5" fontWeight={600} gutterBottom>
          Question Generation
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Select a subject and chapter, then manage objectives and generate questions per module.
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
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Subject
                </Typography>
                <FormControl fullWidth size="small">
                  <InputLabel id="subject-select">Subject</InputLabel>
                  <Select
                    labelId="subject-select"
                    value={selectedSubjectId ?? ''}
                    label="Subject"
                    onChange={(e) => {
                      setSelectedSubjectId(e.target.value ? Number(e.target.value) : null);
                      setSelectedChapterId(null);
                    }}
                  >
                    <MenuItem value="">Select subject</MenuItem>
                    {subjects.map((s) => (
                      <MenuItem key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Chapter
                </Typography>
                <Card variant="outlined" sx={{ maxHeight: 200, overflow: 'auto' }}>
                  <List dense>
                    {chapters.length === 0 ? (
                      <ListItemButton disabled>
                        <ListItemText primary={selectedSubjectId ? 'No chapters' : 'Select subject'} />
                      </ListItemButton>
                    ) : (
                      chapters.map((ch: Chapter) => (
                        <ListItemButton
                          key={ch.id}
                          selected={selectedChapterId === ch.id}
                          onClick={() => setSelectedChapterId(ch.id)}
                        >
                          <ListItemText primary={ch.name} />
                        </ListItemButton>
                      ))
                    )}
                  </List>
                </Card>
              </Grid>
            </Grid>

            {selectedChapter && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Modules in {selectedChapter.name}
                </Typography>
                <Table component={Card} variant="outlined">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Module</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Weightage %</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {modules.map((m: Module) => (
                      <TableRow key={m.id}>
                        <TableCell>{m.name}</TableCell>
                        <TableCell>{m.weightagePercent}%</TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            startIcon={<ListAltIcon />}
                            onClick={() => openObjectives(m.id)}
                            sx={{ mr: 1 }}
                          >
                            Objectives
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<AutoAwesomeIcon />}
                            onClick={() => openGenerateDialog(m.id, m.name)}
                          >
                            Generate
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}

            {generatedQuestions.length > 0 && (
              <Box sx={{ mt: 4 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Generated questions
                  {generatedForModuleId && ` (Module ID: ${generatedForModuleId})`}
                </Typography>
                <Grid container spacing={2}>
                  {generatedQuestions.map((q, idx) => (
                    <Grid size={{ xs: 12 }} key={q.id}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Q{idx + 1} · {q.type}
                          </Typography>
                          <Typography variant="body1" sx={{ mb: 1 }}>
                            {q.stem}
                          </Typography>
                          {q.options && q.options.length > 0 && (
                            <Typography variant="body2" component="div" sx={{ mb: 0.5 }}>
                              Options: {q.options.join(' | ')}
                            </Typography>
                          )}
                          <Typography variant="body2" color="primary.main">
                            Answer: {q.correctAnswer ?? '—'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </>
        )}
      </Box>

      <Drawer
        anchor="right"
        open={objectivesDrawerOpen}
        onClose={closeObjectives}
        PaperProps={{ sx: { width: { xs: '100%', sm: 420 } } }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Module objectives
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddObjective}
            sx={{ mb: 2 }}
          >
            Add objective
          </Button>
          {objectivesError && (
            <Alert severity="error" onClose={() => setObjectivesError(null)} sx={{ mb: 2 }}>
              {objectivesError}
            </Alert>
          )}
          {objectivesLoading ? (
            <CircularProgress size={24} />
          ) : (
            <ObjectivesTable
              objectives={objectives}
              onEdit={handleEditObjective}
              onDelete={handleDeleteObjectiveClick}
            />
          )}
        </Box>
      </Drawer>

      <ObjectiveFormDialog
        open={objectiveFormOpen}
        onClose={handleObjectiveFormClose}
        objective={objectiveToEdit}
        onSubmit={handleObjectiveFormSubmit}
      />

      <Dialog open={deleteObjectiveOpen} onClose={handleDeleteObjectiveClose} maxWidth="xs" fullWidth>
        <DialogTitle>Delete objective?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this objective? This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteObjectiveClose}>Cancel</Button>
          <Button onClick={handleDeleteObjectiveConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={generateDialogOpen} onClose={closeGenerateDialog} maxWidth="xs" fullWidth>
        <DialogTitle>Generate questions</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Generate questions for module: <strong>{generateModuleName}</strong>
          </DialogContentText>
          <TextField
            label="Number of questions"
            type="number"
            inputProps={{ min: 1, max: 20 }}
            value={numQuestions}
            onChange={(e) => setNumQuestions(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
            fullWidth
          />
          {generateError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {generateError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeGenerateDialog}>Cancel</Button>
          <Button onClick={handleGenerateSubmit} variant="contained" disabled={generating}>
            {generating ? 'Generating…' : 'Generate'}
          </Button>
        </DialogActions>
      </Dialog>
    </TeacherLayout>
  );
}
