import { useState } from 'react'
import AuthField from '../components/auth/AuthField.jsx'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import PasswordField from '../components/auth/PasswordField.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/useAuth.js'
import { getVerificationCallbackUrl } from '../auth/backendAuth.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function RegisterPage() {
  const {
    register,
    resendVerificationEmail,
    configurationError,
  } = useAuth()
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null)
  const [pendingEmail, setPendingEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({
      ...current,
      [name]: '',
      ...(name === 'password' ? { confirmPassword: '' } : {}),
    }))
    setStatus(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    const email = form.email.trim()

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Enter your full name.'
    }

    if (!email) {
      nextErrors.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!form.password) {
      nextErrors.password = 'Create a password.'
    } else if (
      form.password.length < 8
      || !/[a-z]/.test(form.password)
      || !/[A-Z]/.test(form.password)
      || !/\d/.test(form.password)
    ) {
      nextErrors.password = 'Use at least 8 characters with uppercase, lowercase, and a number.'
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.'
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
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
      await register({
        email,
        password: form.password,
        name: form.fullName.trim(),
        callbackURL: getVerificationCallbackUrl(window.location.origin),
      })
      setPendingEmail(email)
      setStatus({
        type: 'success',
        message: 'Account created. Check your inbox and click the verification link to finish setting up your account.',
      })
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Account creation failed. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResend() {
    setIsSubmitting(true)
    try {
      await resendVerificationEmail({
        email: pendingEmail,
        callbackURL: getVerificationCallbackUrl(window.location.origin),
      })
      setStatus({ type: 'success', message: 'A new verification link has been sent.' })
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'The verification link could not be sent.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      mode="register"
      title="Create Your Account"
      subtitle="Get ready to bring a little more joy to your Christmas."
      alternateText="Already have an account?"
      alternateLabel="Log in"
      alternateTo="/login"
    >
      {pendingEmail ? (
        <div className="auth-form">
          {configurationError && (
            <p className="auth-form-message auth-form-message-error" role="alert">
              {configurationError}
            </p>
          )}
          {status && (
            <p
              className={`auth-form-message auth-form-message-${status.type}`}
              role={status.type === 'error' ? 'alert' : 'status'}
            >
              {status.message}
            </p>
          )}
          <button
            className="auth-submit"
            type="button"
            disabled={isSubmitting}
            onClick={handleResend}
          >
            {isSubmitting ? 'Sending…' : 'Resend verification link'}
          </button>
        </div>
      ) : (
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthField
          id="fullName"
          label="Full name"
          icon="user"
          value={form.fullName}
          onChange={handleChange}
          error={errors.fullName}
          autoComplete="name"
          placeholder="Your name"
        />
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
          autoComplete="new-password"
          placeholder="At least 8 characters"
        />
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
          placeholder="Enter your password again"
        />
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
          {isSubmitting ? 'Creating account…' : 'Create Account'} <Icon name="arrow" />
        </button>
      </form>
      )}
    </AuthLayout>
  )
}

export default RegisterPage
