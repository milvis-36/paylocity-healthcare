/**
 * Formats a number as currency in USD format
 * @param amount - The amount to format
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number | undefined): string => {
  if (amount === undefined) {
    return '-';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Calculates and formats annual salary from pay rate and paychecks per year
 * @param payRate - The pay rate per paycheck
 * @param paychecksPerYear - Number of paychecks per year
 * @returns Formatted annual salary as currency
 */
export const formatPayRate = (
  payRate: number,
  paychecksPerYear: number,
): string => {
  const yearlySalary = payRate * paychecksPerYear;
  return formatCurrency(yearlySalary);
};
