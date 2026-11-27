import { useRepositories } from './useRepositories'

/** @deprecated Prefer `useRepositories().reminders` */
export const useBillReminderRepository = () => ({ repository: useRepositories().reminders })
