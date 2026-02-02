import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import type { BloomsLevel, ObjectiveStatus } from '../../services/objectives.service';
import type { ObjectiveRow } from './ObjectivesTable';

const MAX_TEXT_LENGTH = 500;
const BLOOMS_LEVELS: BloomsLevel[] = ['L1', 'L2', 'L3', 'L5', 'L6'];
const STATUSES: ObjectiveStatus[] = ['DRAFT', 'APPROVED'];

export interface ObjectiveFormData {
  text: string;
  bloomsLevel: BloomsLevel;
  status: ObjectiveStatus;
}

export interface ObjectiveFormDialogProps {
  open: boolean;
  onClose: () => void;
  /** When set, dialog is in edit mode with these initial values. When null/undefined, create mode. */
  objective?: ObjectiveRow | null;
  /** Called with form data on submit. For edit, parent uses objective.id with updateObjective. */
  onSubmit: (data: ObjectiveFormData) => void;
}

export function ObjectiveFormDialog({
  open,
  onClose,
  objective,
  onSubmit,
}: ObjectiveFormDialogProps) {
  const isEdit = objective != null;
  const [text, setText] = useState('');
  const [bloomsLevel, setBloomsLevel] = useState<BloomsLevel>('L1');
  const [status, setStatus] = useState<ObjectiveStatus>('DRAFT');
  const [textError, setTextError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setText(objective?.text ?? '');
      setBloomsLevel(objective?.bloomsLevel ?? 'L1');
      setStatus(objective?.status ?? 'DRAFT');
      setTextError(null);
    }
  }, [open, objective]);

  const validate = (): boolean => {
    const trimmed = text.trim();
    if (!trimmed) {
      setTextError('Objective text is required');
      return false;
    }
    if (trimmed.length > MAX_TEXT_LENGTH) {
      setTextError(`Maximum ${MAX_TEXT_LENGTH} characters`);
      return false;
    }
    setTextError(null);
    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const trimmed = text.trim();
    onSubmit({ text: trimmed, bloomsLevel, status });
    onClose();
  };

  const handleClose = () => {
    setTextError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit ? 'Edit objective' : 'Add objective'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            label="Objective Text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (textError) setTextError(null);
            }}
            error={!!textError}
            helperText={textError}
            required
            fullWidth
            multiline
            minRows={3}
            maxRows={6}
            inputProps={{ maxLength: MAX_TEXT_LENGTH }}
            placeholder="Enter the learning objective..."
          />
          <FormControl fullWidth required>
            <InputLabel id="objective-blooms-label">Bloom’s Level</InputLabel>
            <Select
              labelId="objective-blooms-label"
              value={bloomsLevel}
              label="Bloom's Level"
              onChange={(e) => setBloomsLevel(e.target.value as BloomsLevel)}
            >
              {BLOOMS_LEVELS.map((level) => (
                <MenuItem key={level} value={level}>
                  {level}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth required>
            <InputLabel id="objective-status-label">Status</InputLabel>
            <Select
              labelId="objective-status-label"
              value={status}
              label="Status"
              onChange={(e) => setStatus(e.target.value as ObjectiveStatus)}
            >
              {STATUSES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s === 'DRAFT' ? 'Draft' : 'Approved'}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          {isEdit ? 'Save' : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
