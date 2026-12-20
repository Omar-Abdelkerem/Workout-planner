import { describe, it, expect } from 'vitest'
import {
  loginUser,
  registerUser,
  saveSession,
  getSession,
  clearSession,
} from '../src/services/authService'

describe('authService', () => {
  it('logs in the demo user without exposing the password', async () => {
    const user = await loginUser({ email: 'demo@workout.com', password: 'Demo1234' })
    expect(user.email).toBe('demo@workout.com')
    expect(user.password).toBeUndefined()
  })

  it('rejects a wrong password', async () => {
    await expect(
      loginUser({ email: 'demo@workout.com', password: 'wrong' })
    ).rejects.toThrow('Invalid email or password.')
  })

  it('rejects registering an email that already exists', async () => {
    await expect(
      registerUser({ name: 'Someone', email: 'DEMO@workout.com', password: 'Demo1234' })
    ).rejects.toThrow('An account with this email already exists.')
  })

  it('saves, reads and clears the session', () => {
    expect(getSession()).toBeNull()
    saveSession({ id: 1, name: 'Demo User', email: 'demo@workout.com' })
    expect(getSession().name).toBe('Demo User')
    clearSession()
    expect(getSession()).toBeNull()
  })
})