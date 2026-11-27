import { provide, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from './useAuth'
import { useConfirm } from './useConfirm'
import { useLocale } from './useLocale'
import { useTransactionLedger } from './useTransactionLedger'
import type { ExportFormat } from '~modules/transactions/domain/entities/Transaction'

export type { ExportFormat }

export function useSharedHeader() {
  const router = useRouter()
  const injectedLogout = inject<(() => Promise<void>) | undefined>('handleLogout', undefined)
  const injectedBack = inject<(() => void) | undefined>('handleBack', undefined)

  return {
    handleLogout: injectedLogout || (async () => { await router.push('/login') }),
    handleBack: injectedBack || (() => router.back())
  }
}

export function useSharedHeaderProvider() {
  const router = useRouter()
  const { logout } = useAuth()
  const confirm = useConfirm()
  const { t } = useLocale()
  const { reset: resetLedger } = useTransactionLedger()

  const handleLogout = async () => {
    const confirmed = await confirm.warning(
      t.value.shell.logoutConfirmTitle,
      t.value.shell.logoutConfirmMessage,
      t.value.shell.logoutConfirmAction,
      t.value.common.cancel
    )

    if (!confirmed) return

    const result = await logout()
    if (result.success) {
      resetLedger()
      await router.push('/login')
    }
  }

  const handleBack = () => {
    router.back()
  }

  provide('handleLogout', handleLogout)
  provide('handleBack', handleBack)

  return {
    handleLogout,
    handleBack
  }
}
