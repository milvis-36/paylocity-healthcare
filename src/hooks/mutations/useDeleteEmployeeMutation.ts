import { useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeKeys } from '../queryKeys';

interface DeleteEmployeeResponse {
  success: boolean;
  message: string;
}

interface DeleteEmployeeError {
  success: false;
  message: string;
  error?: string;
}

export const useDeleteEmployeeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<DeleteEmployeeResponse, DeleteEmployeeError, string>({
    mutationFn: async (employeeId: string) => {
      const response = await fetch(`/api/employees/${employeeId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete employee');
      }

      return response.json();
    },
    onSuccess: (_, employeeId) => {
      queryClient.removeQueries({ queryKey: employeeKeys.detail(employeeId) });
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
  });
};
