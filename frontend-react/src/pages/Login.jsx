import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()

  const validate = () => {
    const newErrors = {}

    if (!email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      newErrors.email = 'Enter a valid email address'
    }

    if (!password) {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = validate()
    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) return

    localStorage.setItem('user', JSON.stringify({ email }))
    navigate('/dashboard')
  }

  return (
    <div className="bg-slate-200 text-slate-800 min-h-screen flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-slate-300 rounded-3xl p-8 shadow-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="w-28 h-28 bg-slate-400 rounded-2xl flex items-center justify-center text-slate-700 font-bold text-xl mb-4">
            Logo
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Fitness Planner</h1>
          <p className="text-slate-700 text-sm font-semibold mt-1">Welcome</p>
          <p className="text-slate-600 text-xs mt-1">Your workouts, organized. (slogan)</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={errors.email ? 'true' : 'false'}
              className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-600"
            />
            {errors.email && (
              <p role="alert" className="text-red-700 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <input
              type="password"
              placeholder="Password"
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={errors.password ? 'true' : 'false'}
              className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-600"
            />
            {errors.password && (
              <p role="alert" className="text-red-700 text-xs mt-1">{errors.password}</p>
            )}
            <div className="text-right mt-1">
              <a href="#" className="text-xs text-slate-600 hover:underline">Forgot password?</a>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-slate-400 hover:bg-slate-500 text-slate-900 font-bold py-3 rounded-xl text-sm transition-colors"
          >
            Login
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-700">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold underline text-slate-900">Sign up</Link>
        </div>
      </div>
    </div>
  )
}

export default Login