import { useState } from 'react';
import axios from 'axios';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import type { SubjectOption } from '../../services/hierarchy.service';
import type { CreateTeacherPayload } from '../../services/users.service';

export interface AddTeacherDialogProps {
  open: boolean;
  subjects: SubjectOption[];
  onClose: () => void;
  onSubmit: (payload: CreateTeacherPayload) => Promise<void>;
}

export function AddTeacherDialog({
  open,
  subjects,
  onClose,
  onSubmit,
}: AddTeacherDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subjectId, setSubjectId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (!submitting) {
      setName('');
      setEmail('');
      setSubjectId('');
      setError(null);
      onClose();
    }
  };

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || subjectId === '') {
      setError('Name, email, and subject are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ name: name.trim(), email: email.trim(), subjectId: Number(subjectId) });
      handleClose();
    } catch (err) {
      setError(
        axios.isAxiosError(err) && typeof err.response?.data === 'object' && err.response?.data !== null && 'message' in err.response?.data && typeof (err.response.data as { message: string }).message === 'string'
          ? (err.response.data as { message: string }).message
          : 'Failed to create teacher'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add teacher</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Default password will be: <strong>{name.trim() || 'name'}@123</strong>
        </Typography>
        <TextField
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          fullWidth
          required
          margin="normal"
          autoComplete="name"
        />
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          required
          margin="normal"
          autoComplete="email"
        />
        <FormControl fullWidth required margin="normal">
          <InputLabel id="add-teacher-subject-label">Subject</InputLabel>
          <Select
            labelId="add-teacher-subject-label"
            label="Subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
          >
            <MenuItem value="">
              <em>Select subject</em>
            </MenuItem>
            {subjects.map((s) => (
              <MenuItem key={s.id} value={String(s.id)}>
                {s.name} ({s.code})
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {error && (
          <Typography color="error" variant="body2" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={submitting}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={submitting} startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}>
          {submitting ? 'Creating…' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
