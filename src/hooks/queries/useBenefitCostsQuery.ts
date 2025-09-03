import { api } from '@/infrastructure/axios';
import { useQuery } from '@tanstack/react-query';
import { BenefitCost } from '../../domain/entities';
import { benefitCostKeys } from '../queryKeys';

export const useBenefitCostsQuery = () => {
  return useQuery({
    queryKey: benefitCostKeys.all,
    queryFn: async (): Promise<BenefitCost[]> => {
      const response = await api.get<BenefitCost[]>(`/api/benefit-costs`);

      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
