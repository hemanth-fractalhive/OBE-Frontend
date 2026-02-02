import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

export interface ExcelErrorItem {
  rowNumber: number;
  message: string;
}

export interface ExcelErrorTableProps {
  errors: ExcelErrorItem[];
}

export function ExcelErrorTable({ errors }: ExcelErrorTableProps) {
  if (errors.length === 0) return null;

  return (
    <Box>
      <Typography variant="subtitle2" color="error" sx={{ mb: 1 }}>
        Validation errors ({errors.length})
      </Typography>
      <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 320, overflow: 'auto' }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell component="th" sx={{ fontWeight: 600 }}>
                Row Number
              </TableCell>
              <TableCell component="th" sx={{ fontWeight: 600 }}>
                Error Message
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {errors.map((err, index) => (
              <TableRow key={`${err.rowNumber}-${index}`}>
                <TableCell>{err.rowNumber}</TableCell>
                <TableCell>{err.message}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
