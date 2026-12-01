/**
 * Telegram Bot Webhook Adapter
 * Thin HTTP adapter: routes /link through BotLinkingUseCase and all other
 * commands through ProcessBotMessageUseCase — zero self-HTTP hops.
 */
import { createClient } from '@supabase/supabase-js'
import { BotLinkingUseCase } from '../../../../src/modules/bot/application/use-cases/BotLinkingUseCase'
import { ProcessBotMessageUseCase } from '../../../../src/modules/bot/application/use-cases/ProcessBotMessageUseCase'
import { SupabaseBotUserRepository } from '../../../../src/modules/bot/infrastructure/SupabaseBotUserRepository'
import { SupabaseTransactionRepository } from '../../../../src/modules/transactions/infrastructure/SupabaseTransactionRepository'
import { SupabaseCategoryRepository } from '../../../../src/modules/categories/infrastructure/repositories/SupabaseCategoryRepository'
import { ParseBotCommandUseCase } from '../../../../src/modules/transactions/application/use-cases/ParseBotCommandUseCase'
import { AddTransactionUseCase } from '../../../../src/modules/transactions/application/use-cases/AddTransactionUseCase'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const message = body?.message

    if (!message || !message.chat?.id) {
      return { ok: true }
    }

    const chatId = message.chat.id
    const text: string = message.text || ''
    const username: string | undefined = message.from?.username

    const config = useRuntimeConfig()
    const botToken = config.telegramBotToken
    const supabase = createClient(config.public.supabaseUrl, config.public.supabaseKey)
    const botUserRepo = new SupabaseBotUserRepository(supabase)

    // /link delegates directly to the tested BotLinkingUseCase domain module
    if (text.trim().startsWith('/link ')) {
      const token = text.trim().replace('/link ', '').trim()
      const botLinking = new BotLinkingUseCase(botUserRepo)
      const linkResult = await botLinking.verifyAndLink({
        token,
        platform: 'telegram',
        platformUserId: chatId.toString(),
        platformUsername: username
      })

      const reply = linkResult.success
        ? '✅ Berhasil menghubungkan bot dengan akun Anda!\n\n' +
          'Gunakan /expense [jumlah] [kategori] [catatan], /income [jumlah] [kategori] [catatan], atau /commands.'
        : '❌ Gagal menghubungkan bot: ' + (linkResult.message || 'Token tidak valid')

      await sendTelegramMessage(botToken, chatId, reply)
      return { ok: true }
    }

    // Delegate all other messages to the tested Bot Domain module
    const transactionRepo = new SupabaseTransactionRepository(supabase)
    const categoryRepo = new SupabaseCategoryRepository(supabase)

    const processBotMessage = new ProcessBotMessageUseCase(
      botUserRepo,
      new ParseBotCommandUseCase(),
      new AddTransactionUseCase(transactionRepo),
      categoryRepo
    )

    const response = await processBotMessage.execute({
      message: {
        id: String(message.message_id || Date.now()),
        platform: 'telegram',
        platformUserId: chatId.toString(),
        text,
        receivedAt: new Date()
      }
    })

    await sendTelegramMessage(botToken, chatId, response.text)
    return { ok: true }
  } catch (error: any) {
    console.error('Webhook error:', error)
    return { ok: false, error: error.message }
  }
})

async function sendTelegramMessage(botToken: string, chatId: number, text: string) {
  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML'
    })
  })
}
