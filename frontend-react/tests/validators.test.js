import { describe, it, expect } from 'vitest'
import {
  validateEmail,
  validatePassword,
  validateLoginForm,
  validateRegisterForm,
} from '../src/utils/validators'

describe('validators', () => {
  it('rejects an empty or invalid email', () => {
    expect(validateEmail('')).toBe('Email is required.')
    expect(validateEmail('not-an-email')).toBe('Enter a valid email address.')
  })

  it('accepts a valid email', () => {
    expect(validateEmail('demo@workout.com')).toBe('')
  })

  it('enforces the password rules', () => {
    expect(validatePassword('short1')).toBe('Password must be at least 8 characters.')
    expect(validatePassword('12345678')).toBe('Password must contain a letter.')
    expect(validatePassword('abcdefgh')).toBe('Password must contain a number.')
    expect(validatePassword('Demo1234')).toBe('')
  })

  it('returns field errors for an empty login form', () => {
    const errors = validateLoginForm({ email: '', password: '' })
    expect(errors.email).toBe('Email is required.')
    expect(errors.password).toBe('Password is required.')
  })

  it('returns no errors for a valid register form', () => {
    const errors = validateRegisterForm({
      name: 'Marwan',
      email: 'marwan@workout.com',
      password: 'Demo1234',
      confirmPassword: 'Demo1234',
    })
    expect(errors).toEqual({})
  })

  it('flags mismatched passwords on register', () => {
    const errors = validateRegisterForm({
      name: 'Marwan',
      email: 'marwan@workout.com',
      password: 'Demo1234',
      confirmPassword: 'Different1',
    })
    expect(errors.confirmPassword).toBe('Passwords do not match.')
  })
})