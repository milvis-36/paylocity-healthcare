import { EmployeeInfo } from '@/domain/viewmodels';
import { api } from '@/infrastructure/axios';
import { useQuery } from '@tanstack/react-query';
import { employeeKeys } from '../queryKeys';

interface EmployeeInfosResponse {
  data: EmployeeInfo[];
  count: number;
  message?: string;
}

export const useEmployeeInfosQuery = () => {
  return useQuery({
    queryKey: employeeKeys.lists(),
    queryFn: async (): Promise<EmployeeInfo[]> => {
      const response = await api.get<EmployeeInfosResponse>('/api/list');

      return response.data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
