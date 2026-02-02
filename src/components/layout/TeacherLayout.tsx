import Box from '@mui/material/Box';
import { TopBar, TOP_BAR_HEIGHT } from './TopBar';

export interface TeacherLayoutProps {
  children: React.ReactNode;
}

export function TeacherLayout({ children }: TeacherLayoutProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopBar />
      <Box
        component="main"
        sx={{
          flex: 1,
          mt: `${TOP_BAR_HEIGHT}px`,
          minHeight: `calc(100vh - ${TOP_BAR_HEIGHT}px)`,
          overflow: 'auto',
          p: { xs: 2, sm: 3 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
