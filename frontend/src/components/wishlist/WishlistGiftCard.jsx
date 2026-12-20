import { useState } from 'react'
import Icon from '../Icon.jsx'

function WishlistGiftCard({ gift, onEdit, onDelete, onToggleFavorite }) {
  const [failedImageUrl, setFailedImageUrl] = useState('')
  const imageIsAvailable = gift.imageUrl && failedImageUrl !== gift.imageUrl
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(gift.price)

  return (
    <article className={`wishlist-gift-card${gift.favorite ? ' wishlist-gift-card-favorite' : ''}`}>
      <div className={`wishlist-gift-art wishlist-art-${gift.tone || 'pine'}`}>
        {imageIsAvailable ? (
          <img
            src={gift.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setFailedImageUrl(gift.imageUrl)}
          />
        ) : (
          <div className="wishlist-art-placeholder" aria-hidden="true">
            <span className="wishlist-art-orbit" />
            <span className="wishlist-art-spark wishlist-art-spark-one">✦</span>
            <span className="wishlist-art-spark wishlist-art-spark-two">✧</span>
            <span className="wishlist-art-present"><i /><b /></span>
            <span className="wishlist-art-caption">A little something lovely</span>
          </div>
        )}
        {gift.favorite && <span className="wishlist-favorite-ribbon"><Icon name="heart" /> FAVORITE</span>}
        <button
          className={`wishlist-favorite-button${gift.favorite ? ' is-favorite' : ''}`}
          type="button"
          aria-label={gift.favorite ? `Remove ${gift.name} from favorites` : `Mark ${gift.name} as favorite`}
          aria-pressed={gift.favorite}
          onClick={() => onToggleFavorite(gift.id)}
        >
          <Icon name="heart" />
        </button>
      </div>

      <div className="wishlist-gift-content">
        <div className="wishlist-gift-meta">
          <span className="wishlist-category-pill">{gift.category}</span>
          <strong className="wishlist-gift-price">{formattedPrice}</strong>
        </div>
        <h2>{gift.name}</h2>
        <p className="wishlist-gift-description">
          {gift.description || 'A lovely gift idea for the season.'}
        </p>
        {gift.productUrl && (
          <a
            className="wishlist-product-link"
            href={gift.productUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            View product link <Icon name="arrow" />
          </a>
        )}
        <div className="wishlist-gift-actions">
          <button type="button" onClick={() => onEdit(gift)}>
            <Icon name="edit" /> Edit
          </button>
          <button
            className="wishlist-delete-button"
            type="button"
            onClick={() => onDelete(gift.id)}
          >
            <Icon name="trash" /> Delete
          </button>
        </div>
      </div>
    </article>
  )
}

export default WishlistGiftCard
