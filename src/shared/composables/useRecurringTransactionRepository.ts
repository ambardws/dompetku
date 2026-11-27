import { useRepositories } from './useRepositories'

/** @deprecated Prefer `useRepositories().recurring` */
export const useRecurringTransactionRepository = () => ({ repository: useRepositories().recurring })
