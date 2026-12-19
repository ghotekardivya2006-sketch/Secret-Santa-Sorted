import { formatInr } from '../../utils/budgetPlanner.js'

function BudgetCategoryChart({ categories }) {
  const scaleMax = Math.max(
    1,
    ...categories.flatMap(({ plannedAmount, actualAmount }) => [plannedAmount, actualAmount]),
  )

  return (
    <section className="budget-panel budget-category-panel" aria-labelledby="budget-category-title">
      <div className="budget-panel-heading">
        <div>
          <p className="budget-panel-eyebrow">WHERE IT GOES</p>
          <h2 id="budget-category-title">Category breakdown</h2>
        </div>
        <span className="budget-chart-legend">
          <i className="budget-legend-planned" /> Planned
          <i className="budget-legend-actual" /> Actual
        </span>
      </div>

      {categories.length > 0 ? (
        <div className="budget-category-list">
          {categories.map((category) => (
            <div className="budget-category-row" key={category.category}>
              <div className="budget-category-label">
                <strong>{category.category}</strong>
                <span>Planned {formatInr(category.plannedAmount)} <b>·</b> Actual {formatInr(category.actualAmount)}</span>
              </div>
              <div className="budget-category-track" aria-hidden="true">
                <span
                  className="budget-category-bar budget-category-bar-planned"
                  style={{ width: `${(category.plannedAmount / scaleMax) * 100}%` }}
                />
                <span
                  className="budget-category-bar budget-category-bar-actual"
                  style={{ width: `${(category.actualAmount / scaleMax) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="budget-chart-empty">Add expenses to see your category-wise spending.</p>
      )}
    </section>
  )
}

export default BudgetCategoryChart
