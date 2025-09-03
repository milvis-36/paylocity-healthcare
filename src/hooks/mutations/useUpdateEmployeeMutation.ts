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

interface UpdateEmployeeResponse {
  success: boolean;
  message: string;
  data: Employee;
}

interface UpdateEmployeeError {
  success: false;
  message: string;
  error?: string;
}

export const useUpdateEmployeeMutation = (employeeId: string) => {
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();

  return useMutation<
    UpdateEmployeeResponse,
    UpdateEmployeeError,
    UpdateEmployeeData
  >({
    mutationFn: async (updates: UpdateEmployeeData) => {
      const response = await api.put<UpdateEmployeeResponse>(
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
