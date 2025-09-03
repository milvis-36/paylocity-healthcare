import { DiscountViewModel } from '@/domain/viewmodels/DiscountViewModel';
import { api } from '@/infrastructure/axios';
import { useQuery } from '@tanstack/react-query';
import { discountKeys } from '../queryKeys';

export const useDiscountsQuery = () => {
  return useQuery({
    queryKey: discountKeys.all,
    queryFn: async (): Promise<DiscountViewModel[]> => {
      const response = await api.get<DiscountViewModel[]>('/api/discounts');

      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
