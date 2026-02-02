import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import AddIcon from '@mui/icons-material/Add';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { listTeachers, createTeacher, type TeacherInfo, type CreateTeacherPayload } from '../../services/users.service';
import { getSubjects, type SubjectOption } from '../../services/hierarchy.service';
import { AddTeacherDialog } from '../../components/admin/AddTeacherDialog';

export function TeachersPage() {
  const [teachers, setTeachers] = useState<TeacherInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listTeachers();
      setTeachers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        axios.isAxiosError(err) && typeof err.response?.data === 'object' && err.response?.data !== null && 'message' in err.response?.data && typeof (err.response.data as { message: string }).message === 'string'
          ? (err.response.data as { message: string }).message
          : 'Failed to load teachers'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSubjects = useCallback(async () => {
    try {
      const data = await getSubjects();
      setSubjects(Array.isArray(data) ? data : []);
    } catch {
      setSubjects([]);
    }
  }, []);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  useEffect(() => {
    if (dialogOpen) loadSubjects();
  }, [dialogOpen, loadSubjects]);

  const handleAddClick = () => setDialogOpen(true);

  const handleDialogClose = () => setDialogOpen(false);

  const handleDialogSubmit = useCallback(
    async (payload: CreateTeacherPayload) => {
      await createTeacher(payload);
      handleDialogClose();
      await loadTeachers();
    },
    [loadTeachers]
  );

  return (
    <AdminLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <Typography variant="h4" fontWeight={600}>
            Teachers
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddClick}>
            Add teacher
          </Button>
        </Box>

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
          <Paper variant="outlined" sx={{ overflow: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Assigned subject(s)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teachers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                      No teachers yet. Add one to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  teachers.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>{t.name}</TableCell>
                      <TableCell>{t.email}</TableCell>
                      <TableCell>
                        {t.subjects && t.subjects.length > 0
                          ? t.subjects.map((s) => `${s.name} (${s.code})`).join(', ')
                          : '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Paper>
        )}
      </Box>

      <AddTeacherDialog
        open={dialogOpen}
        subjects={subjects}
        onClose={handleDialogClose}
        onSubmit={handleDialogSubmit}
      />
    </AdminLayout>
  );
}
