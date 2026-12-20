import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BudgetCategoryChart from '../components/budget/BudgetCategoryChart.jsx'
import BudgetExpenseCard from '../components/budget/BudgetExpenseCard.jsx'
import BudgetExpenseForm from '../components/budget/BudgetExpenseForm.jsx'
import BudgetSummaryCard from '../components/budget/BudgetSummaryCard.jsx'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import {
  BUDGET_STORAGE_KEY,
  calculateBudgetSummary,
  formatInr,
  parseBudgetPlan,
} from '../utils/budgetPlanner.js'
import './Dashboard.css'
import './BudgetPlannerPage.css'

function loadSavedPlan() {
  try {
    return parseBudgetPlan(window.localStorage.getItem(BUDGET_STORAGE_KEY))
  } catch {
    return {
      plan: { totalBudget: 0, expenses: [] },
      message: 'Browser storage could not be read. Changes may not persist after this page closes.',
    }
  }
}

function BudgetProgress({ title, amount, budget, tone }) {
  const percentage = budget > 0 ? (amount / budget) * 100 : amount > 0 ? 100 : 0
  const width = Math.min(percentage, 100)
  const percentLabel = budget > 0 ? `${Math.round(percentage)}% of budget` : 'Set a total budget to track'

  return (
    <div className={`budget-progress budget-progress-${tone}`}>
      <div className="budget-progress-label">
        <span>{title}</span>
        <strong>{formatInr(amount)} <small>of {formatInr(budget)}</small></strong>
      </div>
      <div
        className="budget-progress-track"
        role="progressbar"
        aria-label={`${title} of total budget`}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={Math.min(Math.round(percentage), 100)}
        aria-valuetext={percentLabel}
      >
        <span style={{ width: `${width}%` }} />
      </div>
      <small className="budget-progress-percent">{percentLabel}</small>
    </div>
  )
}

function BudgetPlannerPage() {
  const navigate = useNavigate()
  const [savedData] = useState(loadSavedPlan)
  const [plan, setPlan] = useState(() => savedData.plan)
  const [budgetDraft, setBudgetDraft] = useState(() => (
    savedData.plan.totalBudget > 0 ? String(savedData.plan.totalBudget) : ''
  ))
  const [budgetError, setBudgetError] = useState('')
  const [storageMessage, setStorageMessage] = useState(savedData.message)
  const [notice, setNotice] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const expenseIdCounter = useRef(0)

  const summary = useMemo(
    () => calculateBudgetSummary(plan.totalBudget, plan.expenses),
    [plan],
  )
  const sortedExpenses = useMemo(
    () => [...plan.expenses].sort((first, second) => second.date.localeCompare(first.date)),
    [plan.expenses],
  )
  const isWithinBudget = (
    plan.totalBudget > 0 &&
    !summary.plannedOverBudget &&
    !summary.actualOverBudget &&
    summary.expensesOverPlan.length === 0
  )

  useEffect(() => {
    if (!sidebarOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  function commitPlan(nextPlan) {
    setPlan(nextPlan)
    try {
      window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(nextPlan))
      setStorageMessage('')
    } catch {
      setStorageMessage('Your changes are visible now but could not be saved in browser storage. They may be lost when this page closes.')
    }
  }

  function saveBudget(event) {
    event.preventDefault()
    const rawBudget = budgetDraft.trim()
    const amount = Number(rawBudget)

    if (!rawBudget || !Number.isFinite(amount) || amount <= 0) {
      setBudgetError('Enter a total budget greater than ₹0.')
      return
    }

    commitPlan({ ...plan, totalBudget: amount })
    setBudgetError('')
    setNotice('Your Christmas budget has been updated in this browser.')
  }

  function openAddExpense() {
    setEditingExpense(null)
    setFormOpen(true)
    setNotice('')
  }

  function openEditExpense(expense) {
    setEditingExpense(expense)
    setFormOpen(true)
    setNotice('')
  }

  function saveExpense(values) {
    if (editingExpense) {
      const updatedExpenses = plan.expenses.map((expense) => (
        expense.id === editingExpense.id ? { ...expense, ...values } : expense
      ))
      commitPlan({ ...plan, expenses: updatedExpenses })
      setNotice(`${values.name} has been updated.`)
    } else {
      const existingIds = new Set(plan.expenses.map((expense) => expense.id))
      let id
      do {
        const uuid = globalThis.crypto?.randomUUID?.()
        id = uuid
          ? `expense-${uuid}`
          : `expense-${Date.now()}-${expenseIdCounter.current}`
        expenseIdCounter.current += 1
      } while (existingIds.has(id))

      commitPlan({
        ...plan,
        expenses: [{ id, ...values }, ...plan.expenses],
      })
      setNotice(`${values.name} has been added to your budget plan.`)
    }

    setFormOpen(false)
    setEditingExpense(null)
  }

  function deleteExpense(id) {
    const expense = plan.expenses.find((item) => item.id === id)
    if (!expense) return

    commitPlan({
      ...plan,
      expenses: plan.expenses.filter((item) => item.id !== id),
    })
    setNotice(`${expense.name} has been removed from your budget plan.`)
  }

  function handleSidebarSelect(item) {
    setSidebarOpen(false)
    if (item.target) navigate(`/dashboard#${item.target}`)
  }

  return (
    <div className="dashboard-app budget-app">
      {sidebarOpen && (
        <button
          className="dashboard-backdrop"
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <DashboardSidebar
        activeItem="budget"
        isOpen={sidebarOpen}
        onSelect={handleSidebarSelect}
      />

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <button
            className="dashboard-menu-toggle"
            type="button"
            aria-label={sidebarOpen ? 'Close dashboard menu' : 'Open dashboard menu'}
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="dashboard-breadcrumb">
            <span className="breadcrumb-sparkle">✦</span>
            <span>YOUR CHRISTMAS, SORTED</span>
          </div>
          <Link className="budget-back-dashboard" to="/dashboard">
            <Icon name="arrow" /> Back to Dashboard
          </Link>
        </div>

        <div className="budget-content">
          <header className="budget-page-heading">
            <div className="budget-heading-copy">
              <p className="budget-eyebrow"><Icon name="snowflake" /> A LITTLE PLAN FOR A LOT OF MAGIC</p>
              <h1>Smart Christmas Budget Planner</h1>
              <p>Make room for the celebration without spending past your comfort zone.</p>
            </div>
            <div className="budget-heading-decoration" aria-hidden="true">
              <span className="budget-heading-halo" />
              <span className="budget-heading-star">✦</span>
              <span className="budget-heading-tree"><i /><i /><i /><b /></span>
              <span className="budget-heading-gift"><i /><b /></span>
            </div>
          </header>

          <div className="budget-demo-banner" role="note">
            <Icon name="lock" />
            <p><strong>Temporary browser storage.</strong> Your budget and expenses are kept in this browser's localStorage only. They are not synced to an account or database.</p>
          </div>

          {storageMessage && (
            <div className="budget-storage-warning" role="alert">
              <Icon name="sparkle" />
              <p>{storageMessage}</p>
            </div>
          )}

          {notice && (
            <div className="budget-notice" role="status" aria-live="polite">
              <Icon name="sparkle" />
              <p>{notice}</p>
              <button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}>×</button>
            </div>
          )}

          <section className="budget-limit-panel" aria-labelledby="budget-limit-title">
            <div className="budget-limit-copy">
              <span className="budget-limit-icon"><Icon name="budget" /></span>
              <div>
                <p className="budget-panel-eyebrow">YOUR FESTIVE SPENDING LIMIT</p>
                <h2 id="budget-limit-title">Set your total Christmas budget</h2>
                <p>Start with a comfortable amount. You can adjust it any time.</p>
              </div>
            </div>
            <form className="budget-limit-form" onSubmit={saveBudget} noValidate>
              <label htmlFor="total-christmas-budget">Total budget (INR)</label>
              <div className={`budget-limit-input-wrap${budgetError ? ' budget-input-invalid' : ''}`}>
                <span>₹</span>
                <input
                  id="total-christmas-budget"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={budgetDraft}
                  onChange={(event) => {
                    setBudgetDraft(event.target.value)
                    setBudgetError('')
                  }}
                  placeholder="e.g. 50000"
                  aria-invalid={Boolean(budgetError)}
                  aria-describedby={budgetError ? 'budget-limit-error' : undefined}
                />
              </div>
              {budgetError && <p className="budget-form-error" id="budget-limit-error" role="alert">{budgetError}</p>}
              <button className="budget-primary-button budget-set-button" type="submit">
                Save Budget <Icon name="arrow" />
              </button>
            </form>
          </section>

          <section className="budget-summary-grid" aria-label="Budget summary">
            <BudgetSummaryCard
              title="Total budget"
              amount={formatInr(plan.totalBudget)}
              detail="Available to plan"
              icon="budget"
              tone="pine"
            />
            <BudgetSummaryCard
              title="Planned expenses"
              amount={formatInr(summary.plannedTotal)}
              detail={`${plan.expenses.length} tracked ${plan.expenses.length === 1 ? 'expense' : 'expenses'}`}
              icon="clipboard"
              tone="gold"
            />
            <BudgetSummaryCard
              title="Actual expenses"
              amount={formatInr(summary.actualTotal)}
              detail="Recorded spending"
              icon="gift"
              tone="berry"
            />
            <BudgetSummaryCard
              title="Remaining balance"
              amount={formatInr(summary.remainingBalance)}
              detail="Budget less actual spending"
              icon="sparkle"
              tone={summary.remainingBalance < 0 ? 'berry' : 'pine'}
            />
          </section>

          <section className="budget-alerts" aria-label="Budget status">
            {plan.totalBudget <= 0 && (
              <div className="budget-status-message budget-status-info" role="status">
                <Icon name="budget" />
                <p>Set a total budget to get personalized spending guidance.</p>
              </div>
            )}
            {summary.plannedOverBudget && (
              <div className="budget-status-message budget-status-warning" role="alert">
                <Icon name="sparkle" />
                <p>Planned expenses exceed your budget by <strong>{formatInr(summary.plannedTotal - plan.totalBudget)}</strong>. Consider adjusting your plan.</p>
              </div>
            )}
            {summary.actualOverBudget && (
              <div className="budget-status-message budget-status-warning" role="alert">
                <Icon name="sparkle" />
                <p>Actual spending is over your total budget by <strong>{formatInr(summary.actualTotal - plan.totalBudget)}</strong>.</p>
              </div>
            )}
            {summary.expensesOverPlan.map((expense) => (
              <div className="budget-status-message budget-status-warning" role="alert" key={expense.id}>
                <Icon name="sparkle" />
                <p><strong>{expense.name}</strong> is {formatInr(expense.actualAmount - expense.plannedAmount)} over its planned amount.</p>
              </div>
            ))}
            {isWithinBudget && (
              <div className="budget-status-message budget-status-good" role="status">
                <Icon name="sparkle" />
                <p>Looking good — your planned and actual spending are within budget.</p>
              </div>
            )}
          </section>

          <div className="budget-insights-grid">
            <section className="budget-panel budget-progress-panel" aria-labelledby="budget-progress-title">
              <div className="budget-panel-heading">
                <div>
                  <p className="budget-panel-eyebrow">YOUR SPENDING PICTURE</p>
                  <h2 id="budget-progress-title">Budget progress</h2>
                </div>
                <span className="budget-panel-heading-icon"><Icon name="chart" /></span>
              </div>
              <BudgetProgress
                title="Planned"
                amount={summary.plannedTotal}
                budget={plan.totalBudget}
                tone={summary.plannedOverBudget ? 'warning' : 'planned'}
              />
              <BudgetProgress
                title="Actual"
                amount={summary.actualTotal}
                budget={plan.totalBudget}
                tone={summary.actualOverBudget ? 'warning' : 'actual'}
              />
              <div className={`budget-remaining-callout${summary.remainingBalance < 0 ? ' budget-remaining-negative' : ''}`}>
                <span>{summary.remainingBalance < 0 ? 'Over budget by' : 'Still available'}</span>
                <strong>{formatInr(Math.abs(summary.remainingBalance))}</strong>
              </div>
            </section>

            <BudgetCategoryChart categories={summary.categoryTotals} />
          </div>

          <section className="budget-expenses-section" aria-labelledby="budget-expenses-title">
            <div className="budget-expenses-heading">
              <div>
                <p className="budget-panel-eyebrow">THE FESTIVE DETAILS</p>
                <h2 id="budget-expenses-title">Your expenses</h2>
                <p>Compare what you planned with what you actually spent.</p>
              </div>
              <button className="budget-primary-button" type="button" onClick={openAddExpense}>
                <Icon name="plus" /> Add Expense
              </button>
            </div>

            {sortedExpenses.length > 0 ? (
              <div className="budget-expense-list">
                {sortedExpenses.map((expense) => (
                  <BudgetExpenseCard
                    key={expense.id}
                    expense={expense}
                    onEdit={openEditExpense}
                    onDelete={deleteExpense}
                  />
                ))}
              </div>
            ) : (
              <div className="budget-empty-state">
                <span className="budget-empty-icon"><Icon name="gift" /></span>
                <h3>No expenses planned yet</h3>
                <p>Add your first Christmas expense to see how it fits your budget.</p>
                <button className="budget-secondary-button" type="button" onClick={openAddExpense}>
                  <Icon name="plus" /> Add your first expense
                </button>
              </div>
            )}
          </section>

          <footer className="budget-page-footer">
            <span>© Secret Santa, Sorted</span>
            <span>INR estimates · Stored in this browser only</span>
          </footer>
        </div>
      </main>

      {formOpen && (
        <BudgetExpenseForm
          expense={editingExpense}
          onClose={() => {
            setFormOpen(false)
            setEditingExpense(null)
          }}
          onSave={saveExpense}
        />
      )}
    </div>
  )
}

export default BudgetPlannerPage
