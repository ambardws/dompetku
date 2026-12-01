/**
 * Link Bot User with Token
 * POST /api/bot/link
 * Thin HTTP adapter delegating to BotLinkingUseCase + SupabaseBotUserRepository.
 */
import { createClient } from '@supabase/supabase-js'
import { BotLinkingUseCase } from '../../../src/modules/bot/application/use-cases/BotLinkingUseCase'
import { SupabaseBotUserRepository } from '../../../src/modules/bot/infrastructure/SupabaseBotUserRepository'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { token, platform, platformUserId, platformUsername } = body || {}

    const config = useRuntimeConfig()
    const supabase = createClient(config.public.supabaseUrl, config.public.supabaseKey)
    const botLinking = new BotLinkingUseCase(new SupabaseBotUserRepository(supabase))

    const result = await botLinking.verifyAndLink({
      token,
      platform,
      platformUserId: platformUserId != null ? String(platformUserId) : '',
      platformUsername
    })

    if (!result.success || !result.botUser) {
      return {
        success: false,
        message: result.message
      }
    }

    return {
      success: true,
      botUser: {
        id: result.botUser.id,
        platform: result.botUser.platform,
        platformUsername: result.botUser.platformUsername
      },
      message: result.message
    }
  } catch (error: any) {
    console.error('Link bot error:', error)
    return {
      success: false,
      message: error.message || 'Failed to link bot'
    }
  }
})
