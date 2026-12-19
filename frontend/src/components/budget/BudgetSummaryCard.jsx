import Icon from '../Icon.jsx'

function BudgetSummaryCard({ title, amount, detail, icon, tone }) {
  return (
    <article className={`budget-summary-card budget-summary-${tone}`}>
      <span className="budget-summary-icon"><Icon name={icon} /></span>
      <p>{title}</p>
      <strong>{amount}</strong>
      <small>{detail}</small>
    </article>
  )
}

export default BudgetSummaryCard
