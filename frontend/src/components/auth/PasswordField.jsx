import { useState } from 'react'
import Icon from '../Icon.jsx'
import AuthField from './AuthField.jsx'

function PasswordField({ id = 'password', label = 'Password', ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <AuthField
      {...props}
      id={id}
      label={label}
      icon="lock"
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          className="password-toggle"
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} />
        </button>
      }
    />
  )
}

export default PasswordField
