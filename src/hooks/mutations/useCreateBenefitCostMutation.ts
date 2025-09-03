import { BenefitCost } from '@/domain/entities';
import { BenefitCostCreate } from '@/domain/viewmodels/BenefitCostViewModels';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { benefitCostKeys } from '../queryKeys';

interface CreateBenefitCostResponse extends BenefitCost {}

interface CreateBenefitCostError {
  error: string;
}

export const useCreateBenefitCostMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateBenefitCostResponse,
    CreateBenefitCostError,
    BenefitCostCreate
  >({
    mutationFn: async (data: BenefitCostCreate) => {
      const response = await fetch('/api/benefit-costs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create benefit cost');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate all benefit cost queries to refetch the data
      queryClient.invalidateQueries({ queryKey: benefitCostKeys.all });
    },
  });
};
