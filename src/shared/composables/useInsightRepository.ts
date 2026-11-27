import { useRepositories } from './useRepositories'

/** @deprecated Prefer `useRepositories().insights` */
export const useInsightRepository = () => ({ repository: useRepositories().insights })
