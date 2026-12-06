
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ShoppingBag, Check } from 'lucide-react'
import { getProductBySlug } from '../services/productService'
import { useCart } from '../context/useCart'
import type { ProductWithCategory } from '../types/database'

type ProductDetailsProps = {
  language?: 'en' | 'ar'
}

export default function ProductDetails({
  language = 'en',
}: ProductDetailsProps) {
  const { slug } = useParams<{ slug: string }>()
  const isArabic = language === 'ar'
  const { addToCart } = useCart()

  const [product, setProduct] = useState<ProductWithCategory | null>(null)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function loadProduct() {
      if (!slug) {
        setError('Product not found.')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        const result = await getProductBySlug(slug)

        if (isMounted) {
          setProduct(result)

          const images = [...(result?.product_images ?? [])].sort(
            (a, b) => a.display_order - b.display_order
          )

          setSelectedImage(
            images.find((image) => image.is_primary)?.image_url ??
            images[0]?.image_url ??
            null
          )
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : 'Something went wrong.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadProduct()

    return () => {
      isMounted = false
    }
  }, [slug])

  const handleAddToCart = () => {
    if (
      !product ||
      !product.is_available ||
      product.stock_quantity <= 0
    ) {
      return
    }

    addToCart(product)
    setAdded(true)
  }

  if (loading) {
    return (
      <main className="product-details-page">
        <p className="products-message">
          {isArabic
            ? 'جارٍ تحميل تفاصيل المنتج...'
            : 'Loading product details...'}
        </p>
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="product-details-page">
        <p className="products-error">
          {isArabic
            ? 'المنتج غير موجود أو حدث خطأ أثناء تحميله.'
            : error || 'Product not found.'}
        </p>

        <Link to="/products">
          {isArabic ? 'العودة إلى المنتجات' : 'Back to Products'}
        </Link>
      </main>
    )
  }

  const productName = isArabic ? product.name_ar : product.name_en
  const description = isArabic
    ? product.description_ar
    : product.description_en

  const images = [...product.product_images].sort(
    (a, b) => a.display_order - b.display_order
  )

  const formattedPrice =
    product.price !== null
      ? new Intl.NumberFormat(isArabic ? 'ar-LB' : 'en-US', {
          style: 'currency',
          currency: product.currency || 'USD',
        }).format(product.price)
      : null

  const inStock =
    product.is_available && product.stock_quantity > 0

  return (
    <main
      className="product-details-page"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div className="product-details-breadcrumb">
        <Link to="/products">
          {isArabic ? 'المنتجات' : 'Products'}
        </Link>
        <span>/</span>
        <span>{productName}</span>
      </div>

      <section className="product-details-layout">
        <div className="product-details-gallery">
          <div className="product-details-main-image">
            {selectedImage ? (
              <img src={selectedImage} alt={productName} />
            ) : (
              <div className="product-card-placeholder">
                <span>Ossaily Wood Art</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="product-details-thumbnails">
              {images.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  className={
                    selectedImage === image.image_url
                      ? 'product-thumbnail active'
                      : 'product-thumbnail'
                  }
                  onClick={() => setSelectedImage(image.image_url)}
                  aria-label={
                    isArabic ? 'اختيار الصورة' : 'Select product image'
                  }
                >
                  <img
                    src={image.image_url}
                    alt={
                      isArabic
                        ? image.alt_text_ar || productName
                        : image.alt_text_en || productName
                    }
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-details-info">
          {product.categories && (
            <p className="product-card-category">
              {isArabic
                ? product.categories.name_ar
                : product.categories.name_en}
            </p>
          )}

          <h1>{productName}</h1>

          {formattedPrice && (
            <p className="product-details-price">{formattedPrice}</p>
          )}

          {description && (
            <p className="product-details-description">
              {description}
            </p>
          )}

          <div className="product-details-availability">
            {inStock ? (
              <>
                <span>
                  {isArabic ? 'متوفر' : 'In Stock'}
                </span>
                <span>
                  {isArabic
                    ? `${product.stock_quantity} قطع متوفرة`
                    : `${product.stock_quantity} available`}
                </span>
              </>
            ) : (
              <span>
                {isArabic ? 'نفدت الكمية' : 'Out of Stock'}
              </span>
            )}
          </div>

          <button
            type="button"
            className="product-details-add-to-cart"
            onClick={handleAddToCart}
            disabled={!inStock}
          >
            {added ? <Check size={18} /> : <ShoppingBag size={18} />}

            {added
              ? isArabic
                ? 'تمت الإضافة إلى السلة'
                : 'Added to Cart'
              : !inStock
                ? isArabic
                  ? 'غير متوفر حالياً'
                  : 'Out of Stock'
                : isArabic
                  ? 'أضف إلى السلة'
                  : 'Add to Cart'}
          </button>

          <Link to="/cart" className="product-details-cart-link">
            {isArabic ? 'عرض سلة المشتريات' : 'View Cart'}
          </Link>

          <Link to="/products" className="product-details-back">
            {isArabic ? 'متابعة التسوق' : 'Continue Shopping'}
          </Link>
        </div>
      </section>
    </main>
  )
}
