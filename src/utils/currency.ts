/**
 * Formats a number as currency in USD format
 * @param amount - The amount to format
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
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
