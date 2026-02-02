import { useState, useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import UploadFileIcon from '@mui/icons-material/UploadFile';

const ACCEPT = '.xlsx,.xls';

export interface ExcelUploadFormProps {
  /** Called when user submits the form with a selected file. */
  onSubmit?: (file: File) => void;
  /** When true, disables the form (e.g. while uploading). */
  disabled?: boolean;
}

export function ExcelUploadForm({ onSubmit, disabled }: ExcelUploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (file && onSubmit) onSubmit(file);
  };

  const handleSelectClick = () => {
    inputRef.current?.click();
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            Upload hierarchy Excel
          </Typography>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <Button
            type="button"
            variant="outlined"
            startIcon={<UploadFileIcon />}
            onClick={handleSelectClick}
            disabled={disabled}
            fullWidth
          >
            Choose file
          </Button>
          {file && (
            <Typography variant="body2" color="text.secondary">
              Selected: {file.name}
            </Typography>
          )}
          <Button
            type="submit"
            variant="contained"
            disabled={!file || disabled}
            fullWidth
          >
            Upload
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
