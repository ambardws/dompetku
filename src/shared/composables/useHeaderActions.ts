import { ref, computed } from 'vue'
import { useToast } from './useToast'
import { useBotLink } from './useBotLink'
import { useLocale } from './useLocale'
import { useTransactionLedger } from './useTransactionLedger'
import { ExportTransactionsUseCase } from '~modules/transactions/application/use-cases/ExportTransactionsUseCase'
import { downloadFile } from '~shared/utils/downloadFile'
import type { Transaction, ExportFormat } from '~modules/transactions/domain/entities/Transaction'

// Singleton dialog state so every page in App Shell shares one working Bot Link dialog
const showBotLinkDialog = ref(false)

export function useHeaderActions() {
  const toast = useToast()
  const { t } = useLocale()
  const { transactions } = useTransactionLedger()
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

  const setTransactions = (items: Transaction[]) => {
    transactions.value = items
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

  return {
    showBotLinkDialog,
    isGeneratingToken,
    linkToken,
    botLinkError,
    botTokenTimeRemaining,
    handleExport,
    setTransactions,
    openBotLinkDialog,
    handleGenerateLinkToken,
    handleCopyToken
  }
}
