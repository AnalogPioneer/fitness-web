import { describe, it, expect } from 'vitest'
import { inviteCodeSchema } from './teams'

describe('inviteCodeSchema', () => {
  it('should accept valid 6-character uppercase alphanumeric codes', () => {
    const validCodes = ['ABC123', 'XYZ789', 'A1B2C3', '123456', 'ABCDEF']

    validCodes.forEach(code => {
      const result = inviteCodeSchema.safeParse({ inviteCode: code })
      expect(result.success).toBe(true)
    })
  })

  it('should reject empty strings', () => {
    const result = inviteCodeSchema.safeParse({ inviteCode: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('6 位')
    }
  })

  it('should reject codes shorter than 6 characters', () => {
    const result = inviteCodeSchema.safeParse({ inviteCode: 'ABC12' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('6 位')
    }
  })

  it('should reject codes longer than 6 characters', () => {
    const result = inviteCodeSchema.safeParse({ inviteCode: 'ABC1234' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('6 位')
    }
  })

  it('should reject codes with lowercase letters', () => {
    const result = inviteCodeSchema.safeParse({ inviteCode: 'abc123' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('大写字母')
    }
  })

  it('should reject codes with special characters', () => {
    const invalidCodes = ['ABC-12', 'AB@123', 'A B123', 'ABC_12']

    invalidCodes.forEach(code => {
      const result = inviteCodeSchema.safeParse({ inviteCode: code })
      expect(result.success).toBe(false)
    })
  })
})
