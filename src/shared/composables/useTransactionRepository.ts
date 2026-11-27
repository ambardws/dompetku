import { useRepositories } from './useRepositories'

/** @deprecated Prefer `useRepositories().transactions` */
export const useTransactionRepository = () => useRepositories().transactions
