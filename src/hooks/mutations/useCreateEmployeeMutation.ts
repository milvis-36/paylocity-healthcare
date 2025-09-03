import { EmployeeCreateInput } from '@/domain/schemas/employeeSchemas';
import { api } from '@/infrastructure/axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeKeys } from '../queryKeys';

interface CreateEmployeeResponse {
  success: boolean;
  message: string;
  data?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface CreateEmployeeError {
  success: false;
  message: string;
  error?: string;
}

export const useCreateEmployeeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateEmployeeResponse,
    CreateEmployeeError,
    EmployeeCreateInput
  >({
    mutationFn: async (employeeData: EmployeeCreateInput) => {
      const response = await api.post<CreateEmployeeResponse>(
        '/api/employees',
        employeeData,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
  });
};
