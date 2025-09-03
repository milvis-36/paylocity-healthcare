import { EmployeeDetail } from '@/domain/viewmodels';
import { api } from '@/infrastructure/axios';
import { useQuery } from '@tanstack/react-query';
import { employeeKeys } from '../queryKeys';

export const useEmployeeDetailQuery = (employeeId: string | null) => {
  return useQuery({
    queryKey: employeeKeys.detail(employeeId || ''),
    queryFn: async (): Promise<EmployeeDetail> => {
      if (!employeeId) {
        throw new Error('Employee ID is required');
      }

      const response = await api.get<EmployeeDetail>(
        `/api/employees/${employeeId}/detail`,
      );

      return response.data;
    },
    enabled: !!employeeId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
