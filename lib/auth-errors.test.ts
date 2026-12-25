import { describe, expect, it } from 'vitest'
import {
  cooldownSecondsFor,
  isEmailSendRateLimit,
  isRateLimit,
  resetRequestErrorMessage,
  signupErrorMessage,
} from './auth-errors'

describe('auth error mapping', () => {
  it('recognises the Supabase email send rate limit', () => {
    const error = { code: 'over_email_send_rate_limit', status: 429 }
    expect(isEmailSendRateLimit(error)).toBe(true)
    expect(isRateLimit(error)).toBe(true)
    expect(cooldownSecondsFor(error)).toBe(300)
    expect(signupErrorMessage(error)).toMatch(/paused/i)
    expect(resetRequestErrorMessage(error)).toMatch(/paused/i)
  })

  it('keeps weak-password and invalid-address guidance specific', () => {
    expect(signupErrorMessage({ code: 'weak_password' })).toMatch(/stronger password/i)
    expect(signupErrorMessage({ code: 'email_address_invalid' })).toMatch(/valid email/i)
    expect(resetRequestErrorMessage({ code: 'email_address_invalid' })).toMatch(/valid email/i)
  })

  it('never reports success wording for a failed reset request', () => {
    const message = resetRequestErrorMessage({ status: 500, message: 'upstream error' })
    expect(message).toMatch(/couldn't send/i)
    expect(message).not.toMatch(/check your inbox/i)
  })

  it('explains when Supabase has not authorised the recipient address', () => {
    expect(signupErrorMessage({ code: 'email_address_not_authorized' })).toMatch(
      /isn't fully set up/i,
    )
    expect(resetRequestErrorMessage({ code: 'email_address_not_authorized' })).toMatch(
      /isn't fully set up/i,
    )
  })

  it('uses a short default cooldown for request limits', () => {
    expect(cooldownSecondsFor({ code: 'over_request_rate_limit' })).toBe(60)
  })
})
