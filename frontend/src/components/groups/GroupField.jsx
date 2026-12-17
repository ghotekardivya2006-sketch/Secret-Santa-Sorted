function GroupField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  helperText,
  min,
  step,
  maxLength,
  rows = 4,
  prefix,
  required = true,
}) {
  const isTextarea = type === 'textarea'

  return (
    <div className={`group-field${error ? ' group-field-invalid' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="field-required" aria-hidden="true"> *</span>}
      </label>
      <div className={`group-input-wrap${isTextarea ? ' group-textarea-wrap' : ''}`}>
        {prefix && <span className="group-input-prefix">{prefix}</span>}
        {isTextarea ? (
          <textarea
            id={id}
            name={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            rows={rows}
            maxLength={maxLength}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
          />
        ) : (
          <input
            id={id}
            name={id}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            min={min}
            step={step}
            maxLength={maxLength}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
          />
        )}
      </div>
      {helperText && <p className="group-field-helper">{helperText}</p>}
      {error && (
        <p className="group-field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default GroupField
