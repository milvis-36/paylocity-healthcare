import { EmployeeDetail } from '@/domain/viewmodels';
import { api } from '@/infrastructure/axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { employeeKeys } from '../queryKeys';

interface EditableDependent {
  id: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  isNew?: boolean;
}

interface UpdateDependentsRequest {
  employeeId: string;
  dependents: EditableDependent[];
}

interface UpdateDependentsResponse {
  success: boolean;
  data: EmployeeDetail;
  message: string;
}

interface UpdateDependentsError {
  success: false;
  message: string;
  error?: string;
}

export const useUpdateDependentsCommitableMutation = (
  employeeId: EmployeeDetail['id'],
) => {
  const queryClient = useQueryClient();

  const mutationResult = useMutation<
    UpdateDependentsResponse,
    UpdateDependentsError,
    UpdateDependentsRequest
  >({
    mutationFn: async ({ employeeId, dependents }) => {
      const response = await api.put<UpdateDependentsResponse>(
        `/api/employees/${employeeId}/dependents`,
        { dependents },
      );
      return response.data;
    },
    onMutate: async ({ employeeId }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: employeeKeys.detail(employeeId),
      });

      // Snapshot the current value (which should already be optimistically updated)
      const currentEmployee = queryClient.getQueryData<EmployeeDetail>(
        employeeKeys.detail(employeeId),
      );

      return { currentEmployee };
    },
    onSettled: (data, error, { employeeId }) => {
      queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(employeeId),
      });
      queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
    },
  });

  const cancelMutation = useCallback(() => {
    queryClient.setQueryData(
      employeeKeys.employeeDependents(employeeId),
      queryClient.getQueryData<EmployeeDetail>(employeeKeys.detail(employeeId))
        ?.dependents ?? [],
    );
  }, [queryClient, employeeId]);

  const mutate = useCallback(
    (dependents: EmployeeDetail['dependents']) => {
      queryClient.setQueryData(
        employeeKeys.employeeDependents(employeeId),
        dependents,
      );
    },
    [queryClient, employeeId],
  );

  const mutateInternally = mutationResult.mutate;

  const commitAsync = useCallback(() => {
    const dependents = queryClient.getQueryData<EmployeeDetail['dependents']>(
      employeeKeys.employeeDependents(employeeId),
    );
    mutateInternally({ employeeId, dependents: dependents ?? [] });
  }, [mutateInternally, employeeId, queryClient]);

  return {
    ...mutationResult,
    mutate,
    mutateAsync: mutate,
    cancelMutation: cancelMutation,
    commitAsync,
  };
};
