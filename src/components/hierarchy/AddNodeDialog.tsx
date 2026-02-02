import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import type { NodeKind } from './HierarchyTree';

/** Form data returned on submit. Course has no parent; parent adds parent id for other node types when calling API. */
export type AddNodeFormData =
  | { kind: 'course'; name: string; code: string }
  | { kind: 'year'; name: string }
  | { kind: 'semester'; name: string }
  | { kind: 'subject'; name: string; code: string; credits: number; totalHours: number }
  | { kind: 'chapter'; name: string; description?: string }
  | { kind: 'module'; name: string; recommendedHours: number; weightagePercent: number };

interface FormState {
  name: string;
  code: string;
  credits: string;
  totalHours: string;
  description: string;
  recommendedHours: string;
  weightagePercent: string;
}

const emptyForm: FormState = {
  name: '',
  code: '',
  credits: '',
  totalHours: '',
  description: '',
  recommendedHours: '',
  weightagePercent: '',
};

function getTitle(kind: NodeKind): string {
  return `Add ${kind.charAt(0).toUpperCase() + kind.slice(1)}`;
}

function validate(
  kind: NodeKind,
  form: FormState
): { valid: boolean; errors: Partial<Record<keyof FormState, string>> } {
  const errors: Partial<Record<keyof FormState, string>> = {};
  if (!form.name.trim()) errors.name = 'Name is required';

  if (kind === 'course' || kind === 'subject') {
    if (!form.code.trim()) errors.code = 'Code is required';
  }
  if (kind === 'subject') {
    const credits = Number(form.credits);
    if (Number.isNaN(credits) || credits < 0) errors.credits = 'Enter a valid number';
    const totalHours = Number(form.totalHours);
    if (Number.isNaN(totalHours) || totalHours < 0) errors.totalHours = 'Enter a valid number';
  }
  if (kind === 'module') {
    const recommendedHours = Number(form.recommendedHours);
    if (Number.isNaN(recommendedHours) || recommendedHours < 0)
      errors.recommendedHours = 'Enter a valid number';
    const weightagePercent = Number(form.weightagePercent);
    if (
      Number.isNaN(weightagePercent) ||
      weightagePercent < 0 ||
      weightagePercent > 100
    )
      errors.weightagePercent = 'Enter 0–100';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

function buildFormData(kind: NodeKind, form: FormState): AddNodeFormData {
  const name = form.name.trim();
  switch (kind) {
    case 'course':
      return { kind: 'course', name, code: form.code.trim() };
    case 'year':
      return { kind: 'year', name };
    case 'semester':
      return { kind: 'semester', name };
    case 'subject':
      return {
        kind: 'subject',
        name,
        code: form.code.trim(),
        credits: Number(form.credits),
        totalHours: Number(form.totalHours),
      };
    case 'chapter':
      return {
        kind: 'chapter',
        name,
        ...(form.description.trim() ? { description: form.description.trim() } : {}),
      };
    case 'module':
      return {
        kind: 'module',
        name,
        recommendedHours: Number(form.recommendedHours),
        weightagePercent: Number(form.weightagePercent),
      };
  }
}

export interface AddNodeDialogProps {
  open: boolean;
  onClose: () => void;
  /** Type of node being added. */
  nodeKind: NodeKind;
  /** Called with form data on submit. Parent adds parent id and calls API. */
  onSubmit: (data: AddNodeFormData) => void;
}

export function AddNodeDialog({
  open,
  onClose,
  nodeKind,
  onSubmit,
}: AddNodeDialogProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (open) {
      setForm(emptyForm);
      setErrors({});
    }
  }, [open, nodeKind]);

  const update = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = () => {
    const { valid, errors: nextErrors } = validate(nodeKind, form);
    setErrors(nextErrors);
    if (!valid) return;
    onSubmit(buildFormData(nodeKind, form));
    onClose();
  };

  const handleClose = () => {
    setForm(emptyForm);
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{getTitle(nodeKind)}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            label={nodeKind === 'course' ? 'Course Name' : 'Name'}
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            error={!!errors.name}
            helperText={errors.name}
            required
            fullWidth
            autoFocus
          />

          {nodeKind === 'course' && (
            <TextField
              label="Course Code"
              value={form.code}
              onChange={(e) => update('code', e.target.value)}
              error={!!errors.code}
              helperText={errors.code}
              required
              fullWidth
            />
          )}

          {nodeKind === 'subject' && (
            <TextField
              label="Code"
              value={form.code}
              onChange={(e) => update('code', e.target.value)}
              error={!!errors.code}
              helperText={errors.code}
              required
              fullWidth
            />
          )}

          {nodeKind === 'subject' && (
            <>
              <TextField
                label="Credits"
                type="number"
                inputProps={{ min: 0 }}
                value={form.credits}
                onChange={(e) => update('credits', e.target.value)}
                error={!!errors.credits}
                helperText={errors.credits}
                required
                fullWidth
              />
              <TextField
                label="Total hours"
                type="number"
                inputProps={{ min: 0 }}
                value={form.totalHours}
                onChange={(e) => update('totalHours', e.target.value)}
                error={!!errors.totalHours}
                helperText={errors.totalHours}
                required
                fullWidth
              />
            </>
          )}

          {nodeKind === 'chapter' && (
            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
          )}

          {nodeKind === 'module' && (
            <>
              <TextField
                label="Recommended hours"
                type="number"
                inputProps={{ min: 0 }}
                value={form.recommendedHours}
                onChange={(e) => update('recommendedHours', e.target.value)}
                error={!!errors.recommendedHours}
                helperText={errors.recommendedHours}
                required
                fullWidth
              />
              <TextField
                label="Weightage %"
                type="number"
                inputProps={{ min: 0, max: 100 }}
                value={form.weightagePercent}
                onChange={(e) => update('weightagePercent', e.target.value)}
                error={!!errors.weightagePercent}
                helperText={errors.weightagePercent}
                required
                fullWidth
              />
            </>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
}
