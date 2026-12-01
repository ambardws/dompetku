/**
 * BotLinkingUseCase
 * Deep Bot Account Linking module: owns cryptographic link-token generation,
 * one-time token verification/expiry cleanup, and platform account linking
 * (same-user re-link update + cross-user hijack protection) behind one seam.
 */
import type { BotUserRepository } from '../../domain/repositories/BotUserRepository'
import type { BotPlatform, BotUser, BotUserLinkToken } from '../../domain/entities/BotUser'
import { LinkBotUserUseCase } from './LinkBotUserUseCase'

export interface VerifyAndLinkInput {
  token: string
  platform: BotPlatform
  platformUserId: string
  platformUsername?: string
}

export interface VerifyAndLinkResult {
  success: boolean
  botUser?: BotUser
  message: string
}

export class BotLinkingUseCase {
  private readonly linkBotUser: LinkBotUserUseCase

  constructor(private readonly repository: BotUserRepository) {
    this.linkBotUser = new LinkBotUserUseCase(repository)
  }

  async generateLinkToken(userId: string): Promise<BotUserLinkToken> {
    if (!userId || userId.trim() === '') {
      throw new Error('User ID is required')
    }
    return await this.repository.createLinkToken(userId)
  }

  async verifyAndLink(input: VerifyAndLinkInput): Promise<VerifyAndLinkResult> {
    const trimmedToken = input.token?.trim()
    if (!trimmedToken || !input.platform || !input.platformUserId?.trim()) {
      return {
        success: false,
        message: 'Missing required fields'
      }
    }

    const userId = await this.repository.verifyLinkToken(trimmedToken)
    if (!userId) {
      return {
        success: false,
        message: 'Invalid or expired token'
      }
    }

    try {
      const botUser = await this.linkBotUser.execute({
        userId,
        platform: input.platform,
        platformUserId: input.platformUserId.trim(),
        platformUsername: input.platformUsername
      })

      return {
        success: true,
        botUser,
        message: 'Bot linked successfully'
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to link bot'
      }
    }
  }
}
