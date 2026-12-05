import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Register() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const validate = () => {
    const newErrors = {}

    if (!form.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    } else if (form.fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters'
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = 'Enter a valid email address'
    }

    if (!form.password) {
      newErrors.password = 'Password is required'
    } else if (form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (form.confirmPassword !== form.password) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = validate()
    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) return

    localStorage.setItem(
      'user',
      JSON.stringify({ name: form.fullName.trim(), email: form.email.trim() })
    )
    navigate('/login')
  }

  const inputClass =
    'w-full bg-slate-100 border-none rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-600'

  return (
    <div className="bg-slate-200 text-slate-800 min-h-screen flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-slate-300 rounded-3xl p-8 shadow-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="w-28 h-28 bg-slate-400 rounded-2xl flex items-center justify-center text-slate-700 font-bold text-xl mb-4">
            Logo
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Fitness Planner</h1>
          <p className="text-slate-700 text-sm font-semibold mt-1">Create an account</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              aria-label="Full Name"
              value={form.fullName}
              onChange={handleChange}
              aria-invalid={errors.fullName ? 'true' : 'false'}
              className={inputClass}
            />
            {errors.fullName && (
              <p role="alert" className="text-red-700 text-xs mt-1">{errors.fullName}</p>
            )}
          </div>

          <div>
            <input
              type="email"
              name="email"
              placeholder="Email address"
              aria-label="Email address"
              value={form.email}
              onChange={handleChange}
              aria-invalid={errors.email ? 'true' : 'false'}
              className={inputClass}
            />
            {errors.email && (
              <p role="alert" className="text-red-700 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <input
              type="password"
              name="password"
              placeholder="Password"
              aria-label="Password"
              value={form.password}
              onChange={handleChange}
              aria-invalid={errors.password ? 'true' : 'false'}
              className={inputClass}
            />
            {errors.password && (
              <p role="alert" className="text-red-700 text-xs mt-1">{errors.password}</p>
            )}
          </div>

          <div>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              aria-label="Confirm password"
              value={form.confirmPassword}
              onChange={handleChange}
              aria-invalid={errors.confirmPassword ? 'true' : 'false'}
              className={inputClass}
            />
            {errors.confirmPassword && (
              <p role="alert" className="text-red-700 text-xs mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-slate-400 hover:bg-slate-500 text-slate-900 font-bold py-3 rounded-xl text-sm transition-colors mt-2"
          >
            Register
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-700">
          You have an account?{' '}
          <Link to="/login" className="font-bold underline text-slate-900">Login</Link>
        </div>
      </div>
    </div>
  )
}

export default Register