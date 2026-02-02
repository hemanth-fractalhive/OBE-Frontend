import { Link, useLocation } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../../hooks/useAuth';

export const TOP_BAR_HEIGHT = 56;

const ADMIN_NAV = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Hierarchy', path: '/admin/hierarchy' },
  { label: 'Excel Upload', path: '/admin/excel' },
  { label: 'Teachers', path: '/admin/teachers' },
] as const;

const TEACHER_NAV = [
  { label: 'Dashboard', path: '/teacher' },
  { label: 'Question Generation', path: '/teacher/question-generation' },
] as const;

function NavLink({
  label,
  path,
  isActive,
}: {
  label: string;
  path: string;
  isActive: boolean;
}) {
  return (
    <Button
      component={Link}
      to={path}
      color="inherit"
      size="small"
      sx={{
        minWidth: 'auto',
        px: 1.5,
        ...(isActive
          ? {
              backgroundColor: 'rgba(255,255,255,0.15)',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' },
            }
          : {}),
      }}
    >
      {label}
    </Button>
  );
}

export function TopBar() {
  const { user, logout, role } = useAuth();
  const location = useLocation();
  const pathname = location.pathname;

  const navItems = role === 'ADMIN' ? ADMIN_NAV : role === 'TEACHER' ? TEACHER_NAV : [];

  return (
    <AppBar
      position="fixed"
      sx={{
        height: TOP_BAR_HEIGHT,
        '& .MuiToolbar-root': {
          minHeight: TOP_BAR_HEIGHT,
          height: TOP_BAR_HEIGHT,
        },
      }}
    >
      <Toolbar disableGutters sx={{ px: 2, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            component={Link}
            to={role === 'ADMIN' ? '/admin' : '/teacher'}
            variant="h6"
            fontWeight={600}
            color="inherit"
            sx={{ textDecoration: 'none', mr: 2 }}
          >
            OBE System
          </Typography>
          {navItems.map(({ label, path }) => (
            <NavLink
              key={path}
              label={label}
              path={path}
              isActive={
                path === '/admin' || path === '/teacher'
                  ? pathname === path || pathname === path + '/'
                  : pathname === path || pathname.startsWith(path + '/')
              }
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2" component="span">
            {user?.name ?? 'User'}
          </Typography>
          <Button
            color="inherit"
            onClick={logout}
            startIcon={<LogoutIcon />}
            size="small"
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
