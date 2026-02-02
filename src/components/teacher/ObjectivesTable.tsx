import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import type { BloomsLevel, ObjectiveStatus } from '../../services/objectives.service';

export interface ObjectiveRow {
  id: number;
  text: string;
  bloomsLevel: BloomsLevel;
  status: ObjectiveStatus;
}

const BLOOMS_LEVELS: BloomsLevel[] = ['L1', 'L2', 'L3', 'L5', 'L6'];
const STATUSES: ObjectiveStatus[] = ['DRAFT', 'APPROVED'];

export interface ObjectivesTableProps {
  objectives: ObjectiveRow[];
  onEdit?: (objective: ObjectiveRow) => void;
  onDelete?: (objective: ObjectiveRow) => void;
}

export function ObjectivesTable({
  objectives,
  onEdit,
  onDelete,
}: ObjectivesTableProps) {
  const [bloomsFilter, setBloomsFilter] = useState<BloomsLevel | ''>('');
  const [statusFilter, setStatusFilter] = useState<ObjectiveStatus | ''>('');

  const filteredObjectives = useMemo(() => {
    return objectives.filter((obj) => {
      if (bloomsFilter !== '' && obj.bloomsLevel !== bloomsFilter) return false;
      if (statusFilter !== '' && obj.status !== statusFilter) return false;
      return true;
    });
  }, [objectives, bloomsFilter, statusFilter]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="objectives-blooms-filter">Bloom’s Level</InputLabel>
          <Select
            labelId="objectives-blooms-filter"
            value={bloomsFilter}
            label="Bloom's Level"
            onChange={(e) => setBloomsFilter((e.target.value || '') as BloomsLevel | '')}
          >
            <MenuItem value="">All</MenuItem>
            {BLOOMS_LEVELS.map((level) => (
              <MenuItem key={level} value={level}>
                {level}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="objectives-status-filter">Status</InputLabel>
          <Select
            labelId="objectives-status-filter"
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter((e.target.value || '') as ObjectiveStatus | '')}
          >
            <MenuItem value="">All</MenuItem>
            {STATUSES.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Objective Text</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Bloom’s Level</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredObjectives.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography variant="body2" color="text.secondary">
                    {objectives.length === 0
                      ? 'No objectives.'
                      : 'No objectives match the filters.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredObjectives.map((obj) => (
                <TableRow key={obj.id}>
                  <TableCell>{obj.text}</TableCell>
                  <TableCell>{obj.bloomsLevel}</TableCell>
                  <TableCell>{obj.status}</TableCell>
                  <TableCell align="right">
                    {onEdit && (
                      <IconButton
                        size="small"
                        aria-label="Edit"
                        onClick={() => onEdit(obj)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                    {onDelete && (
                      <IconButton
                        size="small"
                        aria-label="Delete"
                        onClick={() => onDelete(obj)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
