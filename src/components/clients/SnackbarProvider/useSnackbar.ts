import { useContext } from 'react';
import { SnackbarContext } from './context';

/**
 * Hook pro použití snackbaru v komponentách
 * @returns Objekt s metodami pro zobrazení různých typů snackbarů
 * @example
 * const { showSuccess, showError } = useSnackbar();
 * showSuccess('Operace byla úspěšná!');
 * showError('Něco se pokazilo');
 */
export const useSnackbar = () => {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }
  return context;
};
