import { useRepositories } from './useRepositories'

/** @deprecated Prefer `useRepositories().categories` */
export const useCategoryRepository = () => useRepositories().categories
