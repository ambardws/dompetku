/**
 * ProcessBotMessageUseCase
 * Deep Bot Command Module: handles help commands (/start, /commands),
 * category listing (/categories), and transaction creation (+/-/slash commands)
 * with optional category resolution behind one narrow interface.
 */
import type { BotUserRepository } from '../../domain/repositories/BotUserRepository'
import type { ProcessBotMessageInput, BotResponse } from '../../domain/entities/BotMessage'
import type { ParseBotCommandUseCase } from '../../../transactions/application/use-cases/ParseBotCommandUseCase'
import type { AddTransactionUseCase } from '../../../transactions/application/use-cases/AddTransactionUseCase'
import type { CategoryRepository } from '../../../categories/domain/repositories/CategoryRepository'

export class ProcessBotMessageUseCase {
  constructor(
    private botUserRepository: BotUserRepository,
    private parseBotCommand: ParseBotCommandUseCase,
    private addTransaction: AddTransactionUseCase,
    private categoryRepository?: CategoryRepository
  ) {}

  async execute(input: ProcessBotMessageInput): Promise<BotResponse> {
    try {
      this.validate(input)
      const trimmed = input.message.text.trim()

      // Public informational commands (no account link required)
      if (trimmed === '/start') {
        return {
          success: true,
          text:
            '👋 Selamat datang di Dompetku Bot!\n\n' +
            'Untuk menghubungkan bot dengan akun Anda:\n' +
            '1. Buka aplikasi web Dompetku\n' +
            '2. Klik menu "Link Telegram Bot"\n' +
            '3. Salin token yang muncul\n' +
            '4. Kirim token tersebut dengan perintah:\n' +
            '   /link [token]\n\n' +
            'Gunakan /commands untuk melihat daftar perintah.'
        }
      }

      if (trimmed === '/commands' || trimmed === '/help') {
        return {
          success: true,
          text:
            '📜 Daftar Perintah Dompetku Bot:\n\n' +
            '/start - Informasi awal\n' +
            '/link [token] - Hubungkan bot dengan akun\n' +
            '/expense [jumlah] [kategori] [catatan] - Tambah pengeluaran\n' +
            '/income [jumlah] [kategori] [catatan] - Tambah pemasukan\n' +
            '- [kategori] [jumlah] / + [kategori] [jumlah] - Format singkat\n' +
            '/categories - Daftar kategori Anda'
        }
      }

      // Resolve linked bot user
      const botUser = await this.botUserRepository.findByPlatformUser(
        input.message.platform,
        input.message.platformUserId
      )

      if (!botUser) {
        throw new Error('Bot account not linked. Please link your account first.')
      }

      if (!botUser.isActive) {
        throw new Error('Bot account is not active')
      }

      // /categories command
      if (trimmed.startsWith('/categories')) {
        if (!this.categoryRepository) {
          return {
            success: true,
            text: 'ℹ️ Daftar kategori belum tersedia pada adapter ini.'
          }
        }

        const categories = await this.categoryRepository.getByUserId(botUser.userId)
        if (categories.length === 0) {
          return {
            success: true,
            text: 'ℹ️ Anda belum memiliki kategori. Silakan buat kategori terlebih dahulu di aplikasi web.'
          }
        }

        const list = categories.map(c => `- ${c.name}`).join('\n')
        return {
          success: true,
          text: `📂 Daftar Kategori Anda:\n\n${list}`
        }
      }

      // Parse transaction command
      const command = this.parseBotCommand.execute(trimmed)

      // Resolve categoryId when CategoryRepository adapter is attached
      let resolvedCategoryName = command.category
      let resolvedCategoryId: string | undefined

      if (this.categoryRepository) {
        const categories = await this.categoryRepository.getByUserId(botUser.userId)
        const matched = categories.find(
          c => c.name.toLowerCase() === command.category.toLowerCase()
        )
        if (matched) {
          resolvedCategoryName = matched.name
          resolvedCategoryId = matched.id
        } else if (trimmed.startsWith('/expense') || trimmed.startsWith('/income')) {
          throw new Error(`Category "${command.category}" not found. Create it in the web app first.`)
        }
      }

      // Create transaction through domain use-case (guarantees valid UUID & transactionDate)
      await this.addTransaction.execute({
        userId: botUser.userId,
        type: command.type,
        amount: command.amount,
        category: resolvedCategoryName,
        categoryId: resolvedCategoryId,
        note: command.note
      })

      const formattedAmount = this.formatAmount(command.amount)
      const typeText = command.type === 'income' ? 'Income' : 'Expense'
      let responseText = `✅ ${typeText} added: ${resolvedCategoryName} - Rp ${formattedAmount}`

      if (command.note) {
        responseText += `\nNote: ${command.note}`
      }

      return {
        text: responseText,
        success: true
      }
    } catch (error) {
      return {
        text: `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private validate(input: ProcessBotMessageInput): void {
    if (!input.message.text || input.message.text.trim() === '') {
      throw new Error('Message text is required')
    }
  }

  private formatAmount(amount: number): string {
    return amount.toLocaleString('id-ID')
  }
}
