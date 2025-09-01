'use client';

import { EmployeeInfo } from '@/domain/viewmodels';
import { getInitials } from '@/utils';
import { Warning as WarningIcon } from '@mui/icons-material';
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { FC } from 'react';

interface DeleteConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  employee: EmployeeInfo | null;
  loading?: boolean;
}

export const DeleteConfirmDialog: FC<DeleteConfirmDialogProps> = (props) => {
  const { open, onClose, onConfirm, employee, loading = false } = props;

  if (!employee) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <WarningIcon color="error" sx={{ fontSize: 28 }} />
          <Typography variant="h6" component="span">
            Delete Employee
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              fontSize: '1.2rem',
              fontWeight: 'bold',
            }}
          >
            {getInitials(employee.firstName, employee.lastName)}
          </Avatar>
          <Box>
            <Typography variant="h6">
              {employee.firstName} {employee.lastName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {employee.email}
            </Typography>
          </Box>
        </Box>

        <Typography variant="body1" color="text.primary" sx={{ mb: 1 }}>
          Are you sure you want to delete this employee?
        </Typography>

        <Typography variant="body2" color="error.main" sx={{ fontWeight: 500 }}>
          This action cannot be undone. All employee data, dependents, and
          benefits information will be permanently deleted.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={onClose} disabled={loading} variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          disabled={loading}
          variant="contained"
          color="error"
          startIcon={<WarningIcon />}
        >
          {loading ? 'Deleting...' : 'Delete Employee'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
