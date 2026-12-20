import { useEffect, useState } from 'react'
import Icon from '../Icon.jsx'

const categories = [
  'Books & stationery',
  'Clothing & accessories',
  'Food & drink',
  'Home & decor',
  'Technology',
  'Toys & games',
  'Experiences',
  'Other',
]

function getInitialValues(gift) {
  return gift
    ? {
        name: gift.name,
        description: gift.description,
        category: gift.category,
        price: String(gift.price),
        imageUrl: gift.imageUrl,
        productUrl: gift.productUrl,
        favorite: gift.favorite,
      }
    : {
        name: '',
        description: '',
        category: 'Other',
        price: '',
        imageUrl: '',
        productUrl: '',
        favorite: false,
      }
}

function validateOptionalUrl(value, label) {
  if (!value.trim()) return ''

  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return `${label} must start with http:// or https://.`
    }
  } catch {
    return `Enter a valid ${label.toLowerCase()}.`
  }

  return ''
}

function WishlistGiftForm({ gift, onClose, onSave }) {
  const [values, setValues] = useState(() => getInitialValues(gift))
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
    const priceValue = String(values.price ?? '').trim()
    const price = Number(priceValue)

    if (!values.name.trim()) {
      nextErrors.name = 'Enter a gift name.'
    }
    if (!priceValue || !Number.isFinite(price) || price <= 0) {
      nextErrors.price = 'Enter a valid price greater than zero.'
    }

    const imageError = validateOptionalUrl(values.imageUrl, 'Image URL')
    const productError = validateOptionalUrl(values.productUrl, 'Product URL')
    if (imageError) nextErrors.imageUrl = imageError
    if (productError) nextErrors.productUrl = productError

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      imageUrl: values.imageUrl.trim(),
      productUrl: values.productUrl.trim(),
    })
  }

  return (
    <div className="wishlist-dialog-layer">
      <button
        className="wishlist-dialog-backdrop"
        type="button"
        aria-label="Close gift form"
        onClick={onClose}
      />
      <section
        className="wishlist-form-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wishlist-form-title"
      >
        <button className="wishlist-dialog-close" type="button" aria-label="Close gift form" onClick={onClose}>
          ×
        </button>
        <p className="wishlist-dialog-kicker">A LITTLE SOMETHING SPECIAL</p>
        <h2 id="wishlist-form-title">{gift ? 'Edit Gift Idea' : 'Add a Gift Idea'}</h2>
        <p className="wishlist-dialog-intro">Your changes are saved in this browser only, not to an account or database.</p>

        <form className="wishlist-gift-form" onSubmit={handleSubmit} noValidate>
          <div className={`wishlist-form-field${errors.name ? ' wishlist-form-field-invalid' : ''}`}>
            <label htmlFor="gift-name">Gift name <span aria-hidden="true">*</span></label>
            <input
              id="gift-name"
              type="text"
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="e.g. A cozy knit scarf"
              maxLength={90}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'gift-name-error' : undefined}
              autoFocus
            />
            {errors.name && <p className="wishlist-form-error" id="gift-name-error" role="alert">{errors.name}</p>}
          </div>

          <div className="wishlist-form-field">
            <label htmlFor="gift-description">Description <span className="wishlist-optional-label">OPTIONAL</span></label>
            <textarea
              id="gift-description"
              value={values.description}
              onChange={(event) => updateField('description', event.target.value)}
              placeholder="A color, size, or detail that would help your Secret Santa."
              maxLength={260}
              rows={3}
            />
          </div>

          <div className="wishlist-form-split">
            <div className="wishlist-form-field">
              <label htmlFor="gift-category">Category</label>
              <select
                id="gift-category"
                value={values.category}
                onChange={(event) => updateField('category', event.target.value)}
              >
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </div>
            <div className={`wishlist-form-field${errors.price ? ' wishlist-form-field-invalid' : ''}`}>
              <label htmlFor="gift-price">Approx. price <span aria-hidden="true">*</span></label>
              <div className="wishlist-price-input">
                <span>₹</span>
                <input
                  id="gift-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={values.price}
                  onChange={(event) => updateField('price', event.target.value)}
                  placeholder="25.00"
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={errors.price ? 'gift-price-error' : undefined}
                />
              </div>
              {errors.price && <p className="wishlist-form-error" id="gift-price-error" role="alert">{errors.price}</p>}
            </div>
          </div>

          <div className={`wishlist-form-field${errors.imageUrl ? ' wishlist-form-field-invalid' : ''}`}>
            <label htmlFor="gift-image-url">Product image URL <span className="wishlist-optional-label">OPTIONAL</span></label>
            <input
              id="gift-image-url"
              type="url"
              value={values.imageUrl}
              onChange={(event) => updateField('imageUrl', event.target.value)}
              placeholder="https://example.com/image.jpg"
              aria-invalid={Boolean(errors.imageUrl)}
              aria-describedby={errors.imageUrl ? 'gift-image-error' : undefined}
            />
            {errors.imageUrl && <p className="wishlist-form-error" id="gift-image-error" role="alert">{errors.imageUrl}</p>}
          </div>

          <div className={`wishlist-form-field${errors.productUrl ? ' wishlist-form-field-invalid' : ''}`}>
            <label htmlFor="gift-product-url">Product link <span className="wishlist-optional-label">OPTIONAL</span></label>
            <input
              id="gift-product-url"
              type="url"
              value={values.productUrl}
              onChange={(event) => updateField('productUrl', event.target.value)}
              placeholder="https://example.com/product"
              aria-invalid={Boolean(errors.productUrl)}
              aria-describedby={errors.productUrl ? 'gift-product-error' : undefined}
            />
            {errors.productUrl && <p className="wishlist-form-error" id="gift-product-error" role="alert">{errors.productUrl}</p>}
          </div>

          <label className="wishlist-favorite-toggle">
            <input
              type="checkbox"
              checked={values.favorite}
              onChange={(event) => updateField('favorite', event.target.checked)}
            />
            <span className="wishlist-toggle-heart"><Icon name="heart" /></span>
            <span><strong>Mark as a favorite</strong><small>Give this gift idea a little extra priority.</small></span>
          </label>

          <div className="wishlist-form-actions">
            <button className="wishlist-cancel-button" type="button" onClick={onClose}>Cancel</button>
            <button className="wishlist-save-button" type="submit">
              <Icon name="gift" /> {gift ? 'Save Changes' : 'Add to Wishlist'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default WishlistGiftForm
