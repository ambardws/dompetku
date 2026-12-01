import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from './useAuth'
import { useConfirm } from './useConfirm'
import { useToast } from './useToast'
import { useBotLink } from './useBotLink'
import { useLocale } from './useLocale'
import { useTransactionLedger } from './useTransactionLedger'
import { useCategoryCatalog } from './useCategoryCatalog'
import { useNotifications } from './useNotifications'
import { ExportTransactionsUseCase } from '~modules/transactions/application/use-cases/ExportTransactionsUseCase'
import { downloadFile } from '~shared/utils/downloadFile'
import type { Transaction, ExportFormat } from '~modules/transactions/domain/entities/Transaction'

// Singleton dialog state so every page in App Shell shares one working Bot Link dialog
const showBotLinkDialog = ref(false)

/**
 * Unified App Shell Actions Module
 * Owns export (CSV/Excel), Telegram bot linking dialog, and confirmed logout
 * (including Transaction Ledger realtime teardown) behind one interface.
 */
export function useHeaderActions() {
  const router = useRouter()
  const { logout } = useAuth()
  const confirm = useConfirm()
  const toast = useToast()
  const { t } = useLocale()
  const { transactions, reset: resetLedger } = useTransactionLedger()
  const { reset: resetCategories } = useCategoryCatalog()
  const { reset: resetNotifications } = useNotifications()
  const {
    isGeneratingToken,
    linkToken,
    error: botLinkError,
    generateLinkToken,
    copyTokenToClipboard,
    getTimeRemaining
  } = useBotLink()

  const botTokenTimeRemaining = computed(() => getTimeRemaining())

  const handleExport = async (format: ExportFormat, customTransactions?: Transaction[]) => {
    const source = customTransactions ?? transactions.value
    if (!source || source.length === 0) {
      toast.error(t.value.transactions.exportEmpty)
      return
    }

    try {
      const useCase = new ExportTransactionsUseCase()
      const result = await useCase.execute({
        transactions: source,
        format
      })

      downloadFile(result.content, result.filename, result.mimeType)
      toast.success(t.value.transactions.exportSuccess)
    } catch {
      toast.error(t.value.transactions.exportError)
    }
  }

  const openBotLinkDialog = async () => {
    showBotLinkDialog.value = true
    await handleGenerateLinkToken()
  }

  const handleGenerateLinkToken = async () => {
    const result = await generateLinkToken()
    if (result.success) {
      toast.success(t.value.bot.tokenCreated)
    } else {
      toast.error(result.error || t.value.bot.tokenCreateError)
    }
  }

  const handleCopyToken = async () => {
    const success = await copyTokenToClipboard()
    if (success) {
      toast.success(t.value.bot.tokenCopied)
    } else {
      toast.error(t.value.bot.tokenCopyError)
    }
  }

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
      resetCategories()
      resetNotifications()
      await router.push('/login')
    }
  }

  return {
    showBotLinkDialog,
    isGeneratingToken,
    linkToken,
    botLinkError,
    botTokenTimeRemaining,
    handleExport,
    openBotLinkDialog,
    handleGenerateLinkToken,
    handleCopyToken,
    handleLogout
  }
}
