export interface SnackbarMessage {
  message: string;
  severity?: 'success' | 'info' | 'warning' | 'error';
  autoHideDuration?: number;
}

export interface SnackbarContextType {
  showSnackbar: (
    message: string,
    severity?: SnackbarMessage['severity'],
    autoHideDuration?: number,
  ) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
}
