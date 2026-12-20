import { useEffect, useState } from 'react'
import Icon from '../Icon.jsx'
import { EXPENSE_CATEGORIES, isValidIsoDate } from '../../utils/budgetPlanner.js'

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getInitialValues(expense) {
  if (!expense) {
    return {
      name: '',
      category: EXPENSE_CATEGORIES[0],
      plannedAmount: '',
      actualAmount: '0',
      date: getTodayDate(),
      notes: '',
    }
  }

  return {
    name: expense.name,
    category: expense.category,
    plannedAmount: String(expense.plannedAmount),
    actualAmount: String(expense.actualAmount),
    date: expense.date,
    notes: expense.notes,
  }
}

function BudgetExpenseForm({ expense, onClose, onSave }) {
  const [values, setValues] = useState(() => getInitialValues(expense))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    const plannedValue = String(values.plannedAmount ?? '').trim()
    const actualValue = String(values.actualAmount ?? '').trim()
    const plannedAmount = Number(plannedValue)
    const actualAmount = Number(actualValue)

    if (!values.name.trim()) nextErrors.name = 'Enter an expense name.'
    if (!EXPENSE_CATEGORIES.includes(values.category)) {
      nextErrors.category = 'Choose an expense category.'
    }
    if (!plannedValue || !Number.isFinite(plannedAmount) || plannedAmount <= 0) {
      nextErrors.plannedAmount = 'Enter a planned amount greater than zero.'
    }
    if (!actualValue || !Number.isFinite(actualAmount) || actualAmount < 0) {
      nextErrors.actualAmount = 'Enter an actual amount of zero or more.'
    }
    if (!isValidIsoDate(values.date)) nextErrors.date = 'Choose a valid expense date.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave({
      name: values.name.trim(),
      category: values.category,
      plannedAmount,
      actualAmount,
      date: values.date,
      notes: values.notes.trim(),
    })
  }

  return (
    <div className="budget-dialog-layer">
      <button
        className="budget-dialog-backdrop"
        type="button"
        aria-label="Close expense form"
        onClick={onClose}
      />
      <section
        className="budget-expense-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-expense-form-title"
      >
        <button className="budget-dialog-close" type="button" aria-label="Close expense form" onClick={onClose}>
          ×
        </button>
        <p className="budget-dialog-eyebrow">KEEP THE FESTIVE FINANCES CLEAR</p>
        <h2 id="budget-expense-form-title">{expense ? 'Edit Expense' : 'Add an Expense'}</h2>
        <p className="budget-dialog-intro">Track what you expect to spend and what you actually spend.</p>

        <form className="budget-expense-form" onSubmit={handleSubmit} noValidate>
          <div className={`budget-form-field${errors.name ? ' budget-form-field-invalid' : ''}`}>
            <label htmlFor="budget-expense-name">Expense name <span aria-hidden="true">*</span></label>
            <input
              id="budget-expense-name"
              type="text"
              maxLength={100}
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="e.g. Secret Santa gifts"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'budget-expense-name-error' : undefined}
              autoFocus
            />
            {errors.name && <p className="budget-form-error" id="budget-expense-name-error" role="alert">{errors.name}</p>}
          </div>

          <div className={`budget-form-field${errors.category ? ' budget-form-field-invalid' : ''}`}>
            <label htmlFor="budget-expense-category">Category <span aria-hidden="true">*</span></label>
            <select
              id="budget-expense-category"
              value={values.category}
              onChange={(event) => updateField('category', event.target.value)}
              aria-invalid={Boolean(errors.category)}
            >
              {EXPENSE_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
            {errors.category && <p className="budget-form-error" role="alert">{errors.category}</p>}
          </div>

          <div className="budget-form-split">
            <div className={`budget-form-field${errors.plannedAmount ? ' budget-form-field-invalid' : ''}`}>
              <label htmlFor="budget-planned-amount">Planned amount (INR) <span aria-hidden="true">*</span></label>
              <input
                id="budget-planned-amount"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={values.plannedAmount}
                onChange={(event) => updateField('plannedAmount', event.target.value)}
                placeholder="5000"
                aria-invalid={Boolean(errors.plannedAmount)}
                aria-describedby={errors.plannedAmount ? 'budget-planned-error' : undefined}
              />
              {errors.plannedAmount && <p className="budget-form-error" id="budget-planned-error" role="alert">{errors.plannedAmount}</p>}
            </div>
            <div className={`budget-form-field${errors.actualAmount ? ' budget-form-field-invalid' : ''}`}>
              <label htmlFor="budget-actual-amount">Actual amount (INR) <span aria-hidden="true">*</span></label>
              <input
                id="budget-actual-amount"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={values.actualAmount}
                onChange={(event) => updateField('actualAmount', event.target.value)}
                placeholder="0"
                aria-invalid={Boolean(errors.actualAmount)}
                aria-describedby={errors.actualAmount ? 'budget-actual-error' : undefined}
              />
              {errors.actualAmount && <p className="budget-form-error" id="budget-actual-error" role="alert">{errors.actualAmount}</p>}
            </div>
          </div>

          <div className={`budget-form-field${errors.date ? ' budget-form-field-invalid' : ''}`}>
            <label htmlFor="budget-expense-date">Expense date <span aria-hidden="true">*</span></label>
            <input
              id="budget-expense-date"
              type="date"
              value={values.date}
              onChange={(event) => updateField('date', event.target.value)}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'budget-expense-date-error' : undefined}
            />
            {errors.date && <p className="budget-form-error" id="budget-expense-date-error" role="alert">{errors.date}</p>}
          </div>

          <div className="budget-form-field">
            <label htmlFor="budget-expense-notes">Notes <span className="budget-optional-label">OPTIONAL</span></label>
            <textarea
              id="budget-expense-notes"
              value={values.notes}
              onChange={(event) => updateField('notes', event.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Add a helpful detail or reminder."
            />
          </div>

          <div className="budget-form-actions">
            <button className="budget-form-cancel" type="button" onClick={onClose}>Cancel</button>
            <button className="budget-primary-button" type="submit">
              <Icon name="gift" /> {expense ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default BudgetExpenseForm
