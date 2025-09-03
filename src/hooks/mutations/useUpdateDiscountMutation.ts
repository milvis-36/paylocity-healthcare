import { Discount } from '@/domain/entities';
import { DiscountUpdate } from '@/domain/viewmodels/DiscountUpdate';
import { api } from '@/infrastructure/axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { discountKeys } from '../queryKeys';

interface UpdateDiscountError {
  error: string;
}

export const useUpdateDiscountMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<Discount, UpdateDiscountError, DiscountUpdate>({
    mutationFn: async (update: DiscountUpdate) => {
      const response = await api.put<Discount>(
        `/api/discounts/${update.id}`,
        update,
      );

      return response.data;
    },
    onSuccess: () => {
      // Invalidate all discount queries to refetch the data
      queryClient.invalidateQueries({ queryKey: discountKeys.all });
    },
  });
};
