import { BenefitCost } from '@/domain/entities';
import { BenefitCostCreate } from '@/domain/viewmodels/BenefitCostViewModels';
import { api } from '@/infrastructure/axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { benefitCostKeys } from '../queryKeys';

interface CreateBenefitCostError {
  message: string;
  error?: string;
}

export const useCreateBenefitCostMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<BenefitCost, CreateBenefitCostError, BenefitCostCreate>({
    mutationFn: async (data: BenefitCostCreate) => {
      const response = await api.post<BenefitCost>('/api/benefit-costs', data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate all benefit cost queries to refetch the data
      queryClient.invalidateQueries({ queryKey: benefitCostKeys.all });
    },
  });
};
