import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AuthField from '../components/auth/AuthField.jsx'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import PasswordField from '../components/auth/PasswordField.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/useAuth.js'
import {
  getPostLoginDestination,
  isEmailVerificationSuccess,
} from '../auth/redirect.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, configurationError } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(() => (
    isEmailVerificationSuccess(location)
      ? { type: 'success', message: 'Email verified. You can now sign in.' }
      : null
  ))
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, type, checked, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setStatus(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    const email = form.email.trim()

    if (!email) {
      nextErrors.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!form.password) {
      nextErrors.password = 'Enter your password.'
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setStatus({
        type: 'error',
        message: 'Please correct the highlighted fields and try again.',
      })
      return
    }

    if (configurationError) {
      setStatus({ type: 'error', message: configurationError })
      return
    }

    setIsSubmitting(true)
    try {
      await login({
        email,
        password: form.password,
        remember: form.remember,
      })
      const destination = getPostLoginDestination(location)
      navigate(destination, { replace: true })
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Sign-in failed. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleForgotPassword(event) {
    event.preventDefault()
    setStatus({
      type: 'info',
      message: 'Password recovery is not available in this frontend yet.',
    })
  }

  return (
    <AuthLayout
      mode="login"
      title="Welcome Back"
      subtitle="Sign in to pick up where the holiday magic left off."
      storyTitle="Welcome Back to the"
      storyHighlight="Magic."
      storySubtitle="Your Christmas celebrations are just one login away."
      alternateText="New to Secret Santa, Sorted?"
      alternateLabel="Create an account"
      alternateTo="/register"
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthField
          id="email"
          label="Email address"
          icon="mail"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <PasswordField
          id="password"
          label="Password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
          placeholder="At least 8 characters"
        />
        <div className="auth-form-options">
          <label className="remember-option" htmlFor="remember">
            <input
              id="remember"
              name="remember"
              type="checkbox"
              checked={form.remember}
              onChange={handleChange}
            />
            <span>Remember me</span>
          </label>
          <a
            className="forgot-password-link"
            href="#forgot-password"
            onClick={handleForgotPassword}
          >
            Forgot password?
          </a>
        </div>
        {configurationError && (
          <p className="auth-form-message auth-form-message-error" role="alert">
            {configurationError}
          </p>
        )}
        {status && (
          <p
            className={`auth-form-message auth-form-message-${status.type}`}
            role={status.type === 'error' ? 'alert' : 'status'}
            aria-live={status.type === 'error' ? 'assertive' : 'polite'}
          >
            {status.message}
          </p>
        )}
        <button className="auth-submit" type="submit" disabled={isSubmitting || Boolean(configurationError)}>
          {isSubmitting ? 'Signing in…' : 'Log in'} <Icon name="arrow" />
        </button>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
