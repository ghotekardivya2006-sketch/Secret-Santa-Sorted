import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateBudgetSummary,
  formatInr,
  isValidIsoDate,
  parseBudgetPlan,
} from '../src/utils/budgetPlanner.js'

const expenses = [
  {
    id: 'gift-1',
    name: 'Secret Santa gift',
    category: 'Secret Santa gifts',
    plannedAmount: 5000,
    actualAmount: 5500,
    date: '2026-12-20',
    notes: '',
  },
  {
    id: 'food-1',
    name: 'Christmas dinner',
    category: 'Food and drinks',
    plannedAmount: 3000,
    actualAmount: 2500,
    date: '2026-12-24',
    notes: 'Dinner for family',
  },
]

test('calculates planned, actual, remaining, category totals, and warnings', () => {
  const summary = calculateBudgetSummary(10000, expenses)

  assert.equal(summary.plannedTotal, 8000)
  assert.equal(summary.actualTotal, 8000)
  assert.equal(summary.remainingBalance, 2000)
  assert.equal(summary.plannedOverBudget, false)
  assert.equal(summary.actualOverBudget, false)
  assert.deepEqual(summary.expensesOverPlan.map(({ id }) => id), ['gift-1'])
  assert.deepEqual(summary.categoryTotals, [
    { category: 'Secret Santa gifts', plannedAmount: 5000, actualAmount: 5500 },
    { category: 'Food and drinks', plannedAmount: 3000, actualAmount: 2500 },
  ])
})

test('flags planned and actual spending over budget', () => {
  const summary = calculateBudgetSummary(7000, expenses)

  assert.equal(summary.plannedOverBudget, true)
  assert.equal(summary.actualOverBudget, true)
  assert.equal(summary.remainingBalance, -1000)
})

test('parses empty and malformed saved plans safely', () => {
  assert.deepEqual(parseBudgetPlan(null), {
    plan: { totalBudget: 0, expenses: [] },
    message: '',
  })

  const malformed = parseBudgetPlan('{bad json')
  assert.deepEqual(malformed.plan, { totalBudget: 0, expenses: [] })
  assert.notEqual(malformed.message, '')
})

test('keeps a valid empty plan and skips invalid or duplicate expenses', () => {
  const empty = parseBudgetPlan(JSON.stringify({ totalBudget: 25000, expenses: [] }))
  assert.deepEqual(empty.plan, { totalBudget: 25000, expenses: [] })
  assert.equal(empty.message, '')

  const partial = parseBudgetPlan(JSON.stringify({
    totalBudget: 25000,
    expenses: [expenses[0], expenses[0], { ...expenses[1], plannedAmount: -1 }],
  }))
  assert.equal(partial.plan.expenses.length, 1)
  assert.notEqual(partial.message, '')
})

test('validates calendar dates and formats amounts in INR', () => {
  assert.equal(isValidIsoDate('2026-12-20'), true)
  assert.equal(isValidIsoDate('2026-02-30'), false)
  assert.equal(isValidIsoDate('20-12-2026'), false)
  assert.match(formatInr(123456.78), /₹/)
})
