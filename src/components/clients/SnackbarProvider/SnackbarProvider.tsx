'use client';

import { Alert, Snackbar } from '@mui/material';
import { FC, PropsWithChildren, useCallback, useMemo, useState } from 'react';
import { SnackbarContext } from './context';
import { SnackbarContextType, SnackbarMessage } from './types';

export const SnackbarProvider: FC<PropsWithChildren> = (props) => {
  const { children } = props;

  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<SnackbarMessage['severity']>('info');
  const [autoHideDuration, setAutoHideDuration] = useState(6000);

  const showSnackbar = useCallback(
    (
      message: string,
      severity: SnackbarMessage['severity'] = 'info',
      duration: number = 6000,
    ) => {
      setMessage(message);
      setSeverity(severity);
      setAutoHideDuration(duration);
      setOpen(true);
    },
    [],
  );

  const showSuccess = useCallback(
    (message: string) => showSnackbar(message, 'success'),
    [showSnackbar],
  );
  const showError = useCallback(
    (message: string) => showSnackbar(message, 'error'),
    [showSnackbar],
  );
  const showWarning = useCallback(
    (message: string) => showSnackbar(message, 'warning'),
    [showSnackbar],
  );
  const showInfo = useCallback(
    (message: string) => showSnackbar(message, 'info'),
    [showSnackbar],
  );

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const value: SnackbarContextType = useMemo(
    () => ({
      showSnackbar,
      showSuccess,
      showError,
      showWarning,
      showInfo,
    }),
    [showSnackbar, showSuccess, showError, showWarning, showInfo],
  );

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={autoHideDuration}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleClose} severity={severity} sx={{ width: '100%' }}>
          {message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
};
