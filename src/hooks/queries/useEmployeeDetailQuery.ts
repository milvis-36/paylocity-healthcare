import { EmployeeDetail } from '@/domain/viewmodels';
import { api } from '@/infrastructure/axios';
import { useQuery } from '@tanstack/react-query';
import { employeeKeys } from '../queryKeys';

interface EmployeeDetailResponse {
  success: boolean;
  data: EmployeeDetail;
  message?: string;
}

export const useEmployeeDetailQuery = (employeeId: string | null) => {
  return useQuery({
    queryKey: employeeKeys.detail(employeeId || ''),
    queryFn: async (): Promise<EmployeeDetail> => {
      if (!employeeId) {
        throw new Error('Employee ID is required');
      }

      const response = await api.get<EmployeeDetailResponse>(
        `/api/employees/${employeeId}/detail`,
      );

      if (!response.data.success) {
        throw new Error(
          response.data.message || 'Failed to fetch employee details',
        );
      }

      return response.data.data;
    },
    enabled: !!employeeId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
