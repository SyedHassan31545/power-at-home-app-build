import { describe, expect, it } from 'vitest'
import { safeNextPath } from './auth-redirect'

describe('safeNextPath', () => {
  it('allows the password recovery screen', () => {
    expect(safeNextPath('/auth/reset-password')).toBe('/auth/reset-password')
  })

  it('allows normal app paths with query strings', () => {
    expect(safeNextPath('/app/solar?tab=saved')).toBe('/app/solar?tab=saved')
  })

  it('falls back for other auth screens', () => {
    expect(safeNextPath('/auth/login')).toBe('/app')
    expect(safeNextPath('/auth/reset-password/../login')).toBe('/app')
  })

  it('rejects external and protocol-relative targets', () => {
    expect(safeNextPath('https://evil.example')).toBe('/app')
    expect(safeNextPath('//evil.example')).toBe('/app')
    expect(safeNextPath(null)).toBe('/app')
  })
})
