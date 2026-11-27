import { useRepositories } from './useRepositories'

/** @deprecated Prefer `useRepositories().bot` */
export const useBotUserRepository = () => useRepositories().bot
