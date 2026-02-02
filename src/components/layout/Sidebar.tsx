import { Link, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import PeopleIcon from '@mui/icons-material/People';

export const DRAWER_WIDTH = 240;

const menuItems = [
  { label: 'Dashboard', path: '/admin', icon: <DashboardIcon /> },
  { label: 'Hierarchy', path: '/admin/hierarchy', icon: <AccountTreeIcon /> },
  { label: 'Excel Upload', path: '/admin/excel', icon: <UploadFileIcon /> },
  { label: 'Teachers', path: '/admin/teachers', icon: <PeopleIcon /> },
] as const;

export function Sidebar() {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
        },
      }}
    >
      <Box sx={{ py: 2, px: 2 }}>
        <Typography component="h2" variant="h6" fontWeight={600}>
          OBE System
        </Typography>
      </Box>
      <List component="nav" sx={{ px: 1 }}>
        {menuItems.map(({ label, path, icon }) => {
          const isActive =
            path === '/admin'
              ? pathname === '/admin' || pathname === '/admin/'
              : pathname === path || pathname.startsWith(path + '/');
          return (
            <ListItemButton
              key={path}
              component={Link}
              to={path}
              selected={isActive}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                '&.Mui-selected': {
                  backgroundColor: 'action.selected',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{icon}</ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          );
        })}
      </List>
    </Drawer>
  );
}
