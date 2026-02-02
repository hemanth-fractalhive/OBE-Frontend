import { useState, useCallback } from 'react';
import axios from 'axios';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ExcelUploadForm } from '../../components/excel/ExcelUploadForm';
import { ExcelErrorTable } from '../../components/excel/ExcelErrorTable';
import type { ExcelErrorItem } from '../../components/excel/ExcelErrorTable';
import { uploadHierarchyExcel } from '../../services/excel.service';

export function ExcelUploadPage() {
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ExcelErrorItem[]>([]);

  const resetResult = useCallback(() => {
    setSuccessMessage(null);
    setErrorMessage(null);
    setValidationErrors([]);
  }, []);

  const handleSubmit = useCallback(async (file: File) => {
    resetResult();
    setLoading(true);
    try {
      const result = await uploadHierarchyExcel(file);
      setSuccessMessage(
        result.rowsProcessed != null
          ? `${result.message}. ${result.rowsProcessed} row(s) processed.`
          : result.message
      );
    } catch (err) {
      const message =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : 'Upload failed';
      setErrorMessage(message);
      const errors = axios.isAxiosError(err) && Array.isArray(err.response?.data?.errors)
        ? (err.response.data.errors as ExcelErrorItem[])
        : [];
      setValidationErrors(errors);
    } finally {
      setLoading(false);
    }
  }, [resetResult]);

  return (
    <AdminLayout>
      <Box sx={{ maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h5" fontWeight={600}>
          Upload hierarchy Excel
        </Typography>

        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary">
              Uploading…
            </Typography>
          </Box>
        )}

        {successMessage && (
          <Alert severity="success" onClose={() => setSuccessMessage(null)}>
            {successMessage}
          </Alert>
        )}

        {errorMessage && (
          <Alert severity="error" onClose={() => { setErrorMessage(null); setValidationErrors([]); }}>
            {errorMessage}
          </Alert>
        )}

        <ExcelUploadForm onSubmit={handleSubmit} disabled={loading} />

        {validationErrors.length > 0 && (
          <ExcelErrorTable errors={validationErrors} />
        )}
      </Box>
    </AdminLayout>
  );
}
