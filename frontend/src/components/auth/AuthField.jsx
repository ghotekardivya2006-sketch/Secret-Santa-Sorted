import Icon from '../Icon.jsx'

function AuthField({
  id,
  label,
  icon,
  type = 'text',
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
  trailing,
}) {
  return (
    <div className={`auth-field${error ? ' auth-field-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <Icon name={icon} className="auth-field-icon" />
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {trailing}
      </div>
      {error && (
        <p className="auth-field-error-message" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default AuthField
