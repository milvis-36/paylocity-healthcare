import { Employee } from '@/domain/entities';
import { EmployeeDetail } from '@/domain/viewmodels';
import { useQuery, useQueryClient } from '@tanstack/react-query';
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
      const previewDependents = queryClient.getQueryData<
        EmployeeDetail['dependents']
      >(employeeKeys.employeeDependents(employeeId));

      if (previewDependents) {
        return previewDependents;
      }

      const employeeDetail = queryClient.getQueryData<EmployeeDetail>(
        employeeKeys.detail(employeeId),
      );

      //TODO: promise
      return employeeDetail?.dependents ?? [];
    },
    enabled: !!employeeId && enabled,
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};
