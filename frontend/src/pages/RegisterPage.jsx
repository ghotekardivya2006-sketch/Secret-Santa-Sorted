import { useState } from 'react'
import AuthField from '../components/auth/AuthField.jsx'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import PasswordField from '../components/auth/PasswordField.jsx'
import Icon from '../components/Icon.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null)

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

  function handleSubmit(event) {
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
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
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

    setStatus({
      type: 'success',
      message:
        'Your details pass validation. Account creation is not connected yet, so no account has been created.',
    })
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
        <button className="auth-submit" type="submit">
          Create Account <Icon name="arrow" />
        </button>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage
