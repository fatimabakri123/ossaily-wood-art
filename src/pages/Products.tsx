import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import {
  getCategoryBySlug,
  getProducts,
} from '../services/productService'
import type {
  Category,
  ProductWithCategory,
} from '../types/database'

type ProductsProps = {
  language?: 'en' | 'ar'
}

export default function Products({
  language = 'en',
}: ProductsProps) {
  const isArabic = language === 'ar'
  const [searchParams] = useSearchParams()
  const categorySlug = searchParams.get('category')

  const [products, setProducts] = useState<ProductWithCategory[]>([])
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadProducts() {
      try {
        setLoading(true)
        setError(null)
        setCategory(null)

        let categoryId: string | undefined

        if (categorySlug) {
          const selectedCategory = await getCategoryBySlug(categorySlug)

          if (!selectedCategory) {
            throw new Error('Category not found.')
          }

          categoryId = selectedCategory.id

          if (isMounted) {
            setCategory(selectedCategory)
          }
        }

        const result = await getProducts(categoryId)

        if (isMounted) {
          setProducts(result)
        }
      } catch (err) {
        if (isMounted) {
          setProducts([])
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
  }, [categorySlug])

  const pageTitle = category
    ? isArabic
      ? category.name_ar
      : category.name_en
    : isArabic
      ? 'منتجاتنا'
      : 'Our Products'

  const pageDescription = category
    ? isArabic
      ? category.description_ar || 'اكتشف مجموعتنا من القطع الخشبية المصنوعة بعناية.'
      : category.description_en || 'Explore our thoughtfully crafted wooden collection.'
    : isArabic
      ? 'قطع خشبية مصممة بعناية لتضيف لمسة مميزة ودفئاً إلى مساحتك.'
      : 'Thoughtfully crafted wooden pieces to bring warmth and character to your space.'

  return (
    <main
      className="products-page"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <section className="products-header">
        <p className="products-eyebrow">
          {isArabic ? 'اكتشف مجموعتنا' : 'DISCOVER OUR COLLECTION'}
        </p>

        <h1>{pageTitle}</h1>

        <p>{pageDescription}</p>
      </section>

      <section className="products-grid-section">
        {loading && (
          <p className="products-message">
            {isArabic ? 'جاري تحميل المنتجات...' : 'Loading products...'}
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
              ? 'لا توجد منتجات متاحة في هذا التصنيف حالياً.'
              : 'No products available in this category yet.'}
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
