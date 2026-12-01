/**
 * Generate Link Token for Bot Account Linking
 * POST /api/bot/link-token
 * Thin HTTP adapter delegating to BotLinkingUseCase + SupabaseBotUserRepository.
 */
import { createClient } from '@supabase/supabase-js'
import { BotLinkingUseCase } from '../../../src/modules/bot/application/use-cases/BotLinkingUseCase'
import { SupabaseBotUserRepository } from '../../../src/modules/bot/infrastructure/SupabaseBotUserRepository'

export default defineEventHandler(async (event) => {
  try {
    const config = useRuntimeConfig()
    const supabaseUrl = config.public.supabaseUrl
    const supabaseKey = config.public.supabaseKey

    const authHeader = getHeader(event, 'authorization')
    if (!authHeader) {
      return {
        success: false,
        message: 'Unauthorized - No auth header'
      }
    }

    const accessToken = authHeader.replace(/^Bearer\s+/i, '').trim()
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    })

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (authError || !user) {
      return {
        success: false,
        message: 'Unauthorized - Invalid token'
      }
    }

    const botLinking = new BotLinkingUseCase(new SupabaseBotUserRepository(supabase))
    const linkToken = await botLinking.generateLinkToken(user.id)

    return {
      success: true,
      token: linkToken.token,
      expiresAt: linkToken.expiresAt.toISOString(),
      message: 'Link token generated successfully'
    }
  } catch (error: any) {
    console.error('Link token error:', error)
    return {
      success: false,
      message: error.message || 'Failed to generate link token'
    }
  }
})
