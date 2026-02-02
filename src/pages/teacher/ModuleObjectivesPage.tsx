import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { TeacherLayout } from '../../components/layout/TeacherLayout';
import { ObjectivesTable, type ObjectiveRow } from '../../components/teacher/ObjectivesTable';
import { ObjectiveFormDialog } from '../../components/teacher/ObjectiveFormDialog';
import {
  getObjectivesByModule,
  createObjective,
  updateObjective,
  deleteObjective,
} from '../../services/objectives.service';

export function ModuleObjectivesPage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const [objectives, setObjectives] = useState<ObjectiveRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [objectiveToEdit, setObjectiveToEdit] = useState<ObjectiveRow | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [objectiveToDelete, setObjectiveToDelete] = useState<ObjectiveRow | null>(null);

  const loadObjectives = useCallback(async () => {
    if (!moduleId) return;
    const id = parseInt(moduleId, 10);
    if (Number.isNaN(id)) {
      setError('Invalid module ID');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getObjectivesByModule(id);
      setObjectives(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load objectives');
    } finally {
      setLoading(false);
    }
  }, [moduleId]);

  useEffect(() => {
    loadObjectives();
  }, [loadObjectives]);

  const handleAddClick = () => {
    setObjectiveToEdit(null);
    setFormOpen(true);
  };

  const handleEdit = (objective: ObjectiveRow) => {
    setObjectiveToEdit(objective);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setObjectiveToEdit(null);
  };

  const handleFormSubmit = useCallback(
    async (data: { text: string; bloomsLevel: 'L1' | 'L2' | 'L3' | 'L5' | 'L6'; status: 'DRAFT' | 'APPROVED' }) => {
      if (!moduleId) return;
      const id = parseInt(moduleId, 10);
      if (Number.isNaN(id)) return;
      try {
        if (objectiveToEdit) {
          await updateObjective(objectiveToEdit.id, data);
        } else {
          await createObjective({ ...data, moduleId: id });
        }
        handleFormClose();
        await loadObjectives();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save objective');
      }
    },
    [moduleId, objectiveToEdit, loadObjectives]
  );

  const handleDeleteClick = (objective: ObjectiveRow) => {
    setObjectiveToDelete(objective);
    setDeleteOpen(true);
  };

  const handleDeleteClose = () => {
    setDeleteOpen(false);
    setObjectiveToDelete(null);
  };

  const handleDeleteConfirm = useCallback(async () => {
    if (!objectiveToDelete) return;
    try {
      await deleteObjective(objectiveToDelete.id);
      handleDeleteClose();
      await loadObjectives();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete objective');
    }
  }, [objectiveToDelete, loadObjectives]);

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
          <Typography color="text.secondary">Loading objectives…</Typography>
        </Box>
      </TeacherLayout>
    );
  }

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

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <Typography variant="h5" fontWeight={600}>
            Module objectives
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddClick}>
            Add Objective
          </Button>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <ObjectivesTable
          objectives={objectives}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      </Box>

      <ObjectiveFormDialog
        open={formOpen}
        onClose={handleFormClose}
        objective={objectiveToEdit}
        onSubmit={handleFormSubmit}
      />

      <Dialog open={deleteOpen} onClose={handleDeleteClose} maxWidth="xs" fullWidth>
        <DialogTitle>Delete objective?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this objective? This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </TeacherLayout>
  );
}
