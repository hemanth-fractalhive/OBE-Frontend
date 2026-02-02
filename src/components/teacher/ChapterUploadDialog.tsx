import { useState, useRef } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import type { Chapter } from '../../types/hierarchy';
import { uploadChapterContent } from '../../services/chapterContent.service';

export interface ChapterUploadDialogProps {
  open: boolean;
  chapter: Chapter | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const ACCEPT = '.pdf,.doc,.docx';

export function ChapterUploadDialog({
  open,
  chapter,
  onClose,
  onSuccess,
}: ChapterUploadDialogProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSelectedFile(file ?? null);
    setError(null);
  };

  const handleSelectClick = () => {
    inputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!chapter || !selectedFile) return;
    setUploading(true);
    setError(null);
    try {
      await uploadChapterContent(chapter.id, selectedFile);
      setSelectedFile(null);
      onSuccess?.();
      onClose();
    } catch (err) {
      const message =
        err &&
        typeof err === 'object' &&
        'response' in err &&
        (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(typeof message === 'string' ? message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    if (!uploading) {
      setSelectedFile(null);
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Upload chapter content</DialogTitle>
      <DialogContent>
        {chapter && (
          <>
            <DialogContentText sx={{ mb: 2 }}>
              Upload a PDF or Word document for chapter: <strong>{chapter.name}</strong>
            </DialogContentText>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <Button
              variant="outlined"
              startIcon={<UploadFileIcon />}
              onClick={handleSelectClick}
              disabled={uploading}
              fullWidth
              sx={{ mb: 1 }}
            >
              {selectedFile ? selectedFile.name : 'Choose file (PDF, DOC, DOCX)'}
            </Button>
            {error && (
              <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                {error}
              </Typography>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={uploading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
          startIcon={uploading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {uploading ? 'Uploading…' : 'Upload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
