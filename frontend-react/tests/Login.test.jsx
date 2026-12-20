import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../src/context/AuthContext'
import Login from '../src/pages/Login'

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<h1>Home page</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('Login page', () => {
  it('shows field errors when the form is submitted empty', async () => {
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(screen.getByText('Email is required.')).toBeInTheDocument()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()
  })

  it('shows an error for wrong credentials', async () => {
    renderLogin()
    await userEvent.type(screen.getByLabelText('Email'), 'demo@workout.com')
    await userEvent.type(screen.getByLabelText('Password'), 'WrongPass1')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(
      await screen.findByText('Invalid email or password.', {}, { timeout: 3000 })
    ).toBeInTheDocument()
  })

  it('logs in the demo user and leaves the login page', async () => {
    renderLogin()
    await userEvent.type(screen.getByLabelText('Email'), 'demo@workout.com')
    await userEvent.type(screen.getByLabelText('Password'), 'Demo1234')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByText('Home page', {}, { timeout: 3000 })).toBeInTheDocument()
  })
})