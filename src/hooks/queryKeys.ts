/**
 * Query Key Factory for React Query
 * Based on TkDodo's best practices: https://tkdodo.eu/blog/effective-react-query-keys
 */

export const employeeKeys = {
  all: ['employees'] as const,
  lists: () => [...employeeKeys.all, 'list'] as const,
  list: (filters?: Record<string, unknown>) =>
    filters
      ? ([...employeeKeys.lists(), { filters }] as const)
      : employeeKeys.lists(),
  details: () => [...employeeKeys.all, 'detail'] as const,
  detail: (id: string) => [...employeeKeys.details(), id] as const,
} as const;

export const benefitCostKeys = {
  all: ['benefitCosts'] as const,
  defaults: () => [...benefitCostKeys.all, 'defaults'] as const,
  summaries: () => [...benefitCostKeys.all, 'summaries'] as const,
  detail: (id: string) => [...benefitCostKeys.all, 'detail', id] as const,
} as const;

export const settingsKeys = {
  all: ['settings'] as const,
  defaults: () => [...settingsKeys.all, 'defaults'] as const,
} as const;
