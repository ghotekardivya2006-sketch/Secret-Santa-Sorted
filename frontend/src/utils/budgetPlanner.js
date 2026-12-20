export const BUDGET_STORAGE_KEY = 'secret-santa-sorted:budget-planner:v1'

export const EXPENSE_CATEGORIES = [
  'Secret Santa gifts',
  'Christmas decorations',
  'Food and drinks',
  'Travel',
  'Party expenses',
  'Other expenses',
]

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

export function formatInr(amount) {
  return INR_FORMATTER.format(amount)
}

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function normalizeExpense(expense) {
  if (
    !expense ||
    typeof expense.id !== 'string' ||
    !expense.id.trim() ||
    typeof expense.name !== 'string' ||
    !expense.name.trim() ||
    typeof expense.category !== 'string'
  ) {
    return null
  }

  const plannedValue = String(expense.plannedAmount ?? '').trim()
  const actualValue = String(expense.actualAmount ?? '').trim()
  const plannedAmount = Number(plannedValue)
  const actualAmount = Number(actualValue)
  if (
    !plannedValue ||
    !actualValue ||
    !Number.isFinite(plannedAmount) ||
    plannedAmount <= 0 ||
    !Number.isFinite(actualAmount) ||
    actualAmount < 0 ||
    !isValidIsoDate(expense.date)
  ) {
    return null
  }

  return {
    id: expense.id.trim(),
    name: expense.name.trim(),
    category: EXPENSE_CATEGORIES.includes(expense.category)
      ? expense.category
      : 'Other expenses',
    plannedAmount,
    actualAmount,
    date: expense.date,
    notes: typeof expense.notes === 'string' ? expense.notes : '',
  }
}

export function parseBudgetPlan(rawValue) {
  if (rawValue === null) {
    return { plan: { totalBudget: 0, expenses: [] }, message: '' }
  }

  try {
    const saved = JSON.parse(rawValue)
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
      throw new TypeError('Saved budget data must be an object.')
    }

    const budgetValue = String(saved.totalBudget ?? '').trim()
    const rawBudget = Number(budgetValue)
    const totalBudget = Number.isFinite(rawBudget) && rawBudget >= 0 ? rawBudget : 0
    const hasBudgetError = !budgetValue ||
      saved.totalBudget === null ||
      !Number.isFinite(rawBudget) ||
      rawBudget < 0
    const expensesFieldIsInvalid = saved.expenses !== undefined && !Array.isArray(saved.expenses)
    const sourceExpenses = Array.isArray(saved.expenses) ? saved.expenses : []
    const ids = new Set()
    const expenses = sourceExpenses
      .map(normalizeExpense)
      .filter((expense) => {
        if (!expense || ids.has(expense.id)) return false
        ids.add(expense.id)
        return true
      })

    return {
      plan: { totalBudget, expenses },
      message: hasBudgetError || expensesFieldIsInvalid || expenses.length !== sourceExpenses.length
        ? 'Some saved budget entries were invalid and were skipped. The saved value has not been replaced.'
        : '',
    }
  } catch {
    return {
      plan: { totalBudget: 0, expenses: [] },
      message: 'Saved budget data could not be read. It has not been replaced; you can start a new budget to save fresh data.',
    }
  }
}

export function calculateBudgetSummary(totalBudget, expenses) {
  const plannedTotal = expenses.reduce((sum, expense) => sum + expense.plannedAmount, 0)
  const actualTotal = expenses.reduce((sum, expense) => sum + expense.actualAmount, 0)
  const categoryTotals = EXPENSE_CATEGORIES.map((category) => {
    const categoryExpenses = expenses.filter((expense) => expense.category === category)
    return {
      category,
      plannedAmount: categoryExpenses.reduce((sum, expense) => sum + expense.plannedAmount, 0),
      actualAmount: categoryExpenses.reduce((sum, expense) => sum + expense.actualAmount, 0),
    }
  }).filter((category) => category.plannedAmount > 0 || category.actualAmount > 0)

  return {
    plannedTotal,
    actualTotal,
    remainingBalance: totalBudget - actualTotal,
    categoryTotals,
    expensesOverPlan: expenses.filter((expense) => expense.actualAmount > expense.plannedAmount),
    plannedOverBudget: plannedTotal > totalBudget,
    actualOverBudget: actualTotal > totalBudget,
  }
}
