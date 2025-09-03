'use client';

import { ValidationError } from '@/domain/errors/ValidationError';
import { useSnackbar } from '@/hooks/useSnackbar';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AxiosError } from 'axios';
import { ReactNode, useState } from 'react';

interface QueryProviderProps {
  children: ReactNode;
}

export const QueryProvider = ({ children }: QueryProviderProps) => {
  const { showWarning, showError } = useSnackbar();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            retry: 1,
          },
        },
        queryCache: new QueryCache({
          onError: (error) => {
            showWarning(error.message);
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            if (error instanceof AxiosError) {
              const response = error.response?.data as ValidationError;
              if (response) {
                showError(`${response.message} (${response.code})`);
                return;
              }
            }
            showError(error.message);
          },
        }),
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};
