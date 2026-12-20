import Icon from '../Icon.jsx'
import { formatInr } from '../../utils/budgetPlanner.js'

function formatExpenseDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function BudgetExpenseCard({ expense, onEdit, onDelete }) {
  const isOverPlan = expense.actualAmount > expense.plannedAmount

  return (
    <article className={`budget-expense-card${isOverPlan ? ' budget-expense-over-plan' : ''}`}>
      <div className="budget-expense-main">
        <div className="budget-expense-category-icon"><Icon name="gift" /></div>
        <div className="budget-expense-copy">
          <div className="budget-expense-tags">
            <span className="budget-category-tag">{expense.category}</span>
            <span><Icon name="calendar" /> {formatExpenseDate(expense.date)}</span>
          </div>
          <h3>{expense.name}</h3>
          {expense.notes && <p>{expense.notes}</p>}
          {isOverPlan && (
            <span className="budget-expense-warning">
              <Icon name="sparkle" /> Actual is {formatInr(expense.actualAmount - expense.plannedAmount)} over plan
            </span>
          )}
        </div>
      </div>

      <div className="budget-expense-amounts">
        <div>
          <span>PLANNED</span>
          <strong>{formatInr(expense.plannedAmount)}</strong>
        </div>
        <div>
          <span>ACTUAL</span>
          <strong>{formatInr(expense.actualAmount)}</strong>
        </div>
      </div>

      <div className="budget-expense-actions">
        <button type="button" onClick={() => onEdit(expense)}>
          <Icon name="edit" /> Edit
        </button>
        <button type="button" onClick={() => onDelete(expense.id)} aria-label={`Delete ${expense.name}`}>
          <Icon name="trash" /> Delete
        </button>
      </div>
    </article>
  )
}

export default BudgetExpenseCard
