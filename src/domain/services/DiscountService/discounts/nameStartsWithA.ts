import { CONSTANTS } from '@/constants';
import { IDiscount } from '../types';

/**
 * Discount for names starting with "A".
 * It is case insensitive and ignores leading spaces.
 *
 * @description Discount is applied if the first name starts with "A".
 */
export const nameStartsWithA: IDiscount = {
  canApply: ({ firstName }) => /^\s*a/i.test(firstName),
  discountCode: CONSTANTS.discountCodes.nameStartsWithA,
};
