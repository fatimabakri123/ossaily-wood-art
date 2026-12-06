
import { Link } from 'react-router-dom'
import type { ProductWithCategory } from '../types/database'

type ProductCardProps = {
  product: ProductWithCategory
  language?: 'en' | 'ar'
}

export default function ProductCard({
  product,
  language = 'en',
}: ProductCardProps) {
  const isArabic = language === 'ar'

  const productName = isArabic ? product.name_ar : product.name_en

  const images = [...(product.product_images ?? [])].sort(
    (a, b) => a.display_order - b.display_order
  )

  const image =
    images.find((item) => item.is_primary)?.image_url ??
    images[0]?.image_url

  const currency = product.currency || 'USD'

  return (
    <Link
      to={`/products/${product.slug}`}
      className="product-card"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div className="product-card-image">
        {image ? (
          <img src={image} alt={productName} loading="lazy" />
        ) : (
          <div className="product-card-placeholder">
            <span>Ossaily Wood Art</span>
          </div>
        )}

        {product.is_featured && (
          <span className="product-card-featured">
            {isArabic ? 'مميز' : 'Featured'}
          </span>
        )}
      </div>

      <div className="product-card-info">
        {product.categories && (
          <span className="product-card-category">
            {isArabic
              ? product.categories.name_ar
              : product.categories.name_en}
          </span>
        )}

        <h3>{productName}</h3>

        {product.price !== null && (
          <p className="product-card-price">
            {new Intl.NumberFormat(isArabic ? 'ar-LB' : 'en-US', {
              style: 'currency',
              currency,
            }).format(product.price)}
          </p>
        )}

        <span className="product-card-view">
          {isArabic ? 'عرض التفاصيل' : 'View Details'}
          <ArrowUpRightIcon />
        </span>
      </div>
    </Link>
  )
}

function ArrowUpRightIcon() {
  return <span aria-hidden="true" className="product-card-arrow">↗</span>
}
