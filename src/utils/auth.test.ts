import { describe, expect, it } from 'vitest'
import { checkCredentials, sha256 } from './auth'

describe('auth', () => {
  it('creates sha256 hash', async () => {
    expect(await sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  })

  it('accepts only correct login', async () => {
    expect(await checkCredentials('admin', 'barber123')).toBe(true)
    expect(await checkCredentials('admin', 'wrong')).toBe(false)
    expect(await checkCredentials('user', 'barber123')).toBe(false)
  })
})
