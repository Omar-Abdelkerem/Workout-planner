import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../src/context/AuthContext'
import ProtectedRoute from '../src/components/ProtectedRoute'
import { saveSession } from '../src/services/authService'

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<h1>Login page</h1>} />
          <Route
            path="/private"
            element={
              <ProtectedRoute>
                <h1>Private page</h1>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  it('redirects a logged-out visitor to the login page', () => {
    renderAt('/private')
    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Private page')).not.toBeInTheDocument()
  })

  it('shows the page to a logged-in user', () => {
    saveSession({ id: 1, name: 'Demo User', email: 'demo@workout.com' })
    renderAt('/private')
    expect(screen.getByText('Private page')).toBeInTheDocument()
  })
})