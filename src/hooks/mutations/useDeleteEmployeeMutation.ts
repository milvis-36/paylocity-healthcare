import { api } from '@/infrastructure/axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeKeys } from '../queryKeys';

interface DeleteEmployeeError {
  message: string;
  error?: string;
}

export const useDeleteEmployeeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, DeleteEmployeeError, string>({
    mutationFn: async (employeeId: string) => {
      await api.delete(`/api/employees/${employeeId}`);
    },
    onSuccess: (_, employeeId) => {
      queryClient.removeQueries({ queryKey: employeeKeys.detail(employeeId) });
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
  });
};
