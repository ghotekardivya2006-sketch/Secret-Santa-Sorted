import Icon from '../Icon.jsx'

function GiftSuggestionCard({ idea }) {
  return (
    <article className="gift-suggestion-card">
      <div className="gift-suggestion-art" aria-hidden="true">
        <span className="gift-suggestion-glow" />
        <span className="gift-suggestion-icon">
          <Icon name={idea.ecoFriendly ? 'leaf' : 'gift'} />
        </span>
        <span className="gift-suggestion-spark gift-suggestion-spark-one">✦</span>
        <span className="gift-suggestion-spark gift-suggestion-spark-two">✧</span>
      </div>
      <div className="gift-suggestion-content">
        <div className="gift-suggestion-meta">
          <span>{idea.category}</span>
          <strong>₹{idea.price.toLocaleString('en-IN')}</strong>
        </div>
        <h3>{idea.name}</h3>
        <p>{idea.description}</p>
        <div className="gift-suggestion-badges">
          {idea.handmade && <span><Icon name="sparkle" /> Handmade</span>}
          {idea.ecoFriendly && <span><Icon name="leaf" /> Lower-waste idea</span>}
        </div>
        {idea.alternative && (
          <p className="gift-suggestion-alternative">
            <strong>Thoughtful twist:</strong> {idea.alternative}
          </p>
        )}
      </div>
    </article>
  )
}

export default GiftSuggestionCard
