import { EmployeeDetail } from '@/domain/viewmodels';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Employee } from '../../domain/entities';
import { employeeKeys } from '../queryKeys';

export const useEmployeeDependentsQuery = (options: {
  employeeId: Employee['id'];
  enabled: boolean;
}) => {
  const { employeeId, enabled } = options;
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: employeeKeys.employeeDependents(employeeId),
    queryFn: (): EmployeeDetail['dependents'] => {
      // Zkus najít data v preview cache
      const previewDependents = queryClient.getQueryData<
        EmployeeDetail['dependents']
      >(employeeKeys.employeeDependents(employeeId));

      if (previewDependents) {
        return previewDependents;
      }

      // Pokud nejsou v preview cache, vezmi z hlavní cache
      const employeeDetail = queryClient.getQueryData<EmployeeDetail>(
        employeeKeys.detail(employeeId),
      );

      // asi promise
      return employeeDetail?.dependents ?? [];
    },
    enabled: !!employeeId && enabled,
    staleTime: 0, // Vždy fresh data pro live preview
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};
