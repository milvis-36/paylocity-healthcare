import { Employee } from '@/domain/entities';
import { useSnackbar } from '@/hooks/useSnackbar';
import { api } from '@/infrastructure/axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeKeys } from '../queryKeys';

interface UpdateEmployeeData {
  firstName?: string;
  lastName?: string;
  email?: string;
  payRate?: number;
  paychecksPerYear?: number;
}

interface UpdateEmployeeError {
  message: string;
  error?: string;
}

export const useUpdateEmployeeMutation = (employeeId: string) => {
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();

  return useMutation<Employee, UpdateEmployeeError, UpdateEmployeeData>({
    mutationFn: async (updates: UpdateEmployeeData) => {
      const response = await api.put<Employee>(
        `/api/employees/${employeeId}`,
        updates,
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch employee-related queries
      queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(employeeId),
      });
      queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });

      showSnackbar('Employee updated successfully', 'success');
    },
    onError: (error) => {
      showSnackbar(error.message || 'Failed to update employee', 'error');
    },
  });
};
