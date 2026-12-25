export type AuthErrorShape = {
  code?: string
  status?: number
  message?: string
}

function asAuthError(error: unknown): AuthErrorShape {
  return (error ?? {}) as AuthErrorShape
}

export function isEmailSendRateLimit(error: unknown): boolean {
  const { code } = asAuthError(error)
  return code === 'over_email_send_rate_limit'
}

export function isRateLimit(error: unknown): boolean {
  const { code, status } = asAuthError(error)
  return isEmailSendRateLimit(error) || code === 'over_request_rate_limit' || status === 429
}

const EMAIL_RATE_LIMIT_MESSAGE =
  'Confirmation emails are paused for a while because too many were requested. Please wait up to an hour before trying again.'

const RESET_RATE_LIMIT_MESSAGE =
  'Reset emails are paused for a while because too many were requested. Please wait up to an hour before trying again.'

export function signupErrorMessage(error: unknown): string {
  const { code } = asAuthError(error)
  if (code === 'weak_password' || code === 'weak_password_too_short') {
    return 'Choose a stronger password — at least 8 characters with a mix of letters and numbers.'
  }
  if (code === 'over_email_send_rate_limit') return EMAIL_RATE_LIMIT_MESSAGE
  if (code === 'over_request_rate_limit') {
    return 'Too many attempts in a short time. Please wait a few minutes and try again.'
  }
  if (code === 'email_address_not_authorized') {
    return "This address can't receive sign-up emails yet because email delivery isn't fully set up. Try a different email address or try again later."
  }
  if (code === 'email_address_invalid' || code === 'validation_failed') {
    return 'Enter a valid email address that can receive mail.'
  }
  if (code === 'email_exists' || code === 'user_already_exists') {
    return 'An account may already exist for this email. Try signing in or resetting your password.'
  }
  if (code === 'signup_disabled' || code === 'email_provider_disabled') {
    return 'New sign-ups are unavailable right now.'
  }
  return "We couldn't create your account just now. Please try again."
}

export function resetRequestErrorMessage(error: unknown): string {
  const { code, status } = asAuthError(error)
  if (code === 'over_email_send_rate_limit') return RESET_RATE_LIMIT_MESSAGE
  if (code === 'over_request_rate_limit' || status === 429) {
    return 'Too many attempts in a short time. Please wait a few minutes and try again.'
  }
  if (code === 'email_address_not_authorized') {
    return "This address can't receive reset emails yet because email delivery isn't fully set up. Please try again later."
  }
  if (code === 'email_address_invalid' || code === 'validation_failed') {
    return 'Enter a valid email address that can receive mail.'
  }
  if (code === 'email_provider_disabled') {
    return 'Password reset emails are unavailable right now.'
  }
  return "We couldn't send the reset email right now. Please try again in a moment."
}

/** Seconds to lock the submit button after a failed request, to avoid burning the email quota. */
export function cooldownSecondsFor(error: unknown, fallback = 60): number {
  return isEmailSendRateLimit(error) ? 300 : fallback
}
