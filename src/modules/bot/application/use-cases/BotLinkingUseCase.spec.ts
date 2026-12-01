import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BotLinkingUseCase } from './BotLinkingUseCase'
import type { BotUserRepository } from '../../domain/repositories/BotUserRepository'
import type { BotUser } from '../../domain/entities/BotUser'

function createMockRepo(): BotUserRepository {
  return {
    add: vi.fn().mockResolvedValue(undefined),
    findByPlatformUser: vi.fn().mockResolvedValue(null),
    findByUserId: vi.fn().mockResolvedValue([]),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
    createLinkToken: vi.fn().mockResolvedValue({
      token: 'tok-32-char-nanoid',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      createdAt: new Date()
    }),
    verifyLinkToken: vi.fn().mockResolvedValue('user-1')
  }
}

describe('BotLinkingUseCase', () => {
  let repo: BotUserRepository
  let useCase: BotLinkingUseCase

  beforeEach(() => {
    repo = createMockRepo()
    useCase = new BotLinkingUseCase(repo)
  })

  it('generates link tokens through repository and rejects blank userId', async () => {
    await expect(useCase.generateLinkToken('   ')).rejects.toThrow('User ID is required')
    const token = await useCase.generateLinkToken('user-1')
    expect(token.token).toBe('tok-32-char-nanoid')
    expect(repo.createLinkToken).toHaveBeenCalledWith('user-1')
  })

  it('rejects invalid or expired tokens without touching bot_users', async () => {
    vi.mocked(repo.verifyLinkToken).mockResolvedValueOnce(null)
    const result = await useCase.verifyAndLink({
      token: 'expired-tok',
      platform: 'telegram',
      platformUserId: '12345'
    })
    expect(result.success).toBe(false)
    expect(result.message).toBe('Invalid or expired token')
    expect(repo.add).not.toHaveBeenCalled()
  })

  it('links new platform user and allows same-user re-link update', async () => {
    const first = await useCase.verifyAndLink({
      token: 'valid-tok',
      platform: 'telegram',
      platformUserId: '12345',
      platformUsername: 'ambar'
    })
    expect(first.success).toBe(true)
    expect(first.botUser?.userId).toBe('user-1')
    expect(repo.add).toHaveBeenCalledTimes(1)

    const existing: BotUser = {
      id: 'bot-1',
      userId: 'user-1',
      platform: 'telegram',
      platformUserId: '12345',
      platformUsername: 'old_name',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    vi.mocked(repo.findByPlatformUser).mockResolvedValueOnce(existing)

    const relink = await useCase.verifyAndLink({
      token: 'valid-tok-2',
      platform: 'telegram',
      platformUserId: '12345',
      platformUsername: 'new_name'
    })
    expect(relink.success).toBe(true)
    expect(repo.update).toHaveBeenCalledWith('bot-1', expect.objectContaining({ platformUsername: 'new_name' }))
  })

  it('rejects linking a bot account already bound to a different user', async () => {
    vi.mocked(repo.findByPlatformUser).mockResolvedValueOnce({
      id: 'bot-other',
      userId: 'user-other',
      platform: 'telegram',
      platformUserId: '12345',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    })

    const result = await useCase.verifyAndLink({
      token: 'valid-tok',
      platform: 'telegram',
      platformUserId: '12345'
    })
    expect(result.success).toBe(false)
    expect(result.message).toContain('already linked to another user')
  })
})
