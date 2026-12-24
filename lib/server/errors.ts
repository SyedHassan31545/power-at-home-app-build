export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface DatabaseErrorShape {
  message?: string
  code?: string
  details?: string
  hint?: string
}

const CODE_STATUS: Record<string, number> = {
  '28000': 401,
  '42501': 403,
  '23505': 409,
  '23503': 400,
  '23514': 422,
  '23502': 422,
  '22023': 422,
  '22007': 422,
  '22003': 422,
  P0001: 400,
  PGRST116: 404,
}

export function mapDatabaseError(error: DatabaseErrorShape | null | undefined): ApiError {
  if (!error) return new ApiError(500, 'Something went wrong. Please try again.')
  const code = error.code ?? ''
  const status = CODE_STATUS[code] ?? 400
  let message = error.message?.trim() || 'The request could not be completed.'

  if (code === '23505') {
    if (message.includes('household_memberships')) {
      message = 'You are already part of this household.'
    } else if (message.includes('appliance_usage_entries')) {
      message = 'Usage for that appliance and date already exists.'
    } else {
      message = 'That record already exists.'
    }
  } else if (code === '23503') {
    message = 'That reference is not valid for this household.'
  } else if (code === '23514' || code === '22P02' || code === '22003') {
    message = 'Some of the values provided are out of range.'
  } else if (code === 'PGRST301' || code === 'PGRST303') {
    return new ApiError(401, 'Your session has expired. Please sign in again.')
  }

  return new ApiError(status, message)
}
