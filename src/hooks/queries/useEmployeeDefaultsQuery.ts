import { api } from '@/infrastructure/axios';
import { useQuery } from '@tanstack/react-query';
import { settingsKeys } from '../queryKeys';

interface EmployeeDefaultsResponse {
  payRate: number;
  paychecksPerYear: number;
}

export const useEmployeeDefaultsQuery = () => {
  return useQuery({
    queryKey: settingsKeys.defaults(),
    queryFn: async (): Promise<EmployeeDefaultsResponse> => {
      const response = await api.get<EmployeeDefaultsResponse>(
        '/api/employees/defaults',
      );
      return response.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - defaults don't change often
    retry: 2,
  });
};
