import { useRepositories } from './useRepositories'

/** @deprecated Prefer `useRepositories().budgets` */
export const useBudgetRepository = () => useRepositories().budgets
