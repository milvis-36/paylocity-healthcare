import { api } from '@/infrastructure/axios';
import { useQuery } from '@tanstack/react-query';
import { Discount as DiscountEntity } from '../../domain/entities';
import { DiscountViewModel } from '../../domain/viewmodels/DiscountViewModel';
import { discountKeys } from '../queryKeys';

interface Discount {
  id: string;
  code: string;
  description: string;
  percentage: number;
  active: boolean;
  createdDate: Date;
}

export const useDiscountsQuery = () => {
  return useQuery({
    queryKey: discountKeys.all,
    queryFn: async (): Promise<Discount[]> => {
      const response = await api.get<DiscountViewModel[]>('/api/discounts');

      return response.data.map(
        (discount) =>
          new DiscountEntity(
            discount.id,
            discount.code,
            discount.description,
            discount.percentage,
            discount.active,
            new Date(discount.createdDate),
          ),
      );
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
