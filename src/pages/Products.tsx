
import { useEffect, useState } from 'react'
import ProductCard from '../components/ProductCard'
import { getProducts } from '../services/productService'
import type { ProductWithCategory } from '../types/database'

type ProductsProps = {
  language?: 'en' | 'ar'
}

export default function Products({
  language = 'en',
}: ProductsProps) {
  const isArabic = language === 'ar'

  const [products, setProducts] = useState<ProductWithCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadProducts() {
      try {
        setLoading(true)
        setError(null)

        const result = await getProducts()

        if (isMounted) {
          setProducts(result)
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Something went wrong.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <main
      className="products-page"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <section className="products-header">
        <p className="products-eyebrow">
          {isArabic ? 'اكتشفوا مجموعتنا' : 'DISCOVER OUR COLLECTION'}
        </p>

        <h1>
          {isArabic ? 'منتجاتنا' : 'Our Products'}
        </h1>

        <p>
          {isArabic
            ? 'قطع خشبية مصممة بعناية لتضفي لمسة مميزة ودفئاً على مساحتكم.'
            : 'Thoughtfully crafted wooden pieces to bring warmth and character to your space.'}
        </p>
      </section>

      <section className="products-grid-section">
        {loading && (
          <p className="products-message">
            {isArabic ? 'جارٍ تحميل المنتجات...' : 'Loading products...'}
          </p>
        )}

        {!loading && error && (
          <p className="products-error">
            {isArabic
              ? 'حدث خطأ أثناء تحميل المنتجات.'
              : `Unable to load products: ${error}`}
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="products-message">
            {isArabic
              ? 'لا توجد منتجات متاحة حالياً.'
              : 'No products available yet.'}
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                language={language}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
