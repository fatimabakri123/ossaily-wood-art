
import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/useCart'

type CartProps = {
  language?: 'en' | 'ar'
}

export default function Cart({ language = 'en' }: CartProps) {
  const isArabic = language === 'ar'

  const {
    items,
    itemCount,
    subtotal,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart()

  const currency = items[0]?.product.currency || 'USD'

  const formatPrice = (price: number) =>
    new Intl.NumberFormat(isArabic ? 'ar-LB' : 'en-US', {
      style: 'currency',
      currency,
    }).format(price)

  return (
    <main className="cart-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <header className="cart-header">
        <p className="cart-eyebrow">
          {isArabic ? 'اختياراتكم' : 'YOUR SELECTION'}
        </p>

        <h1>{isArabic ? 'سلة المشتريات' : 'Shopping Cart'}</h1>

        <p>
          {isArabic
            ? `لديكم ${itemCount} قطعة في السلة`
            : `${itemCount} ${itemCount === 1 ? 'item' : 'items'} in your cart`}
        </p>
      </header>

      {items.length === 0 ? (
        <section className="cart-empty">
          <ShoppingBag size={42} strokeWidth={1.2} />

          <h2>
            {isArabic ? 'سلتكم فارغة حالياً' : 'Your cart is empty'}
          </h2>

          <p>
            {isArabic
              ? 'اكتشفوا قطعنا الخشبية وأضيفوا ما يعجبكم إلى سلتكم.'
              : 'Discover our handcrafted wooden pieces and find something you love.'}
          </p>

          <Link to="/products" className="cart-continue-button">
            {isArabic ? 'اكتشفوا المنتجات' : 'Explore Products'}
          </Link>
        </section>
      ) : (
        <section className="cart-content">
          <div className="cart-items">
            {items.map(({ product, quantity }) => {
              const productName = isArabic
                ? product.name_ar
                : product.name_en

              const images = [...(product.product_images ?? [])].sort(
                (a, b) => a.display_order - b.display_order
              )

              const image =
                images.find((item) => item.is_primary)?.image_url ??
                images[0]?.image_url

              const stock = product.stock_quantity
              const inStock = product.is_available && stock > 0
              const maxReached = quantity >= stock

              return (
                <article className="cart-item" key={product.id}>
                  <Link
                    to={`/products/${product.slug}`}
                    className="cart-item-image"
                  >
                    {image ? (
                      <img src={image} alt={productName} />
                    ) : (
                      <span>Ossaily Wood Art</span>
                    )}
                  </Link>

                  <div className="cart-item-info">
                    <Link
                      to={`/products/${product.slug}`}
                      className="cart-item-name"
                    >
                      {productName}
                    </Link>

                    <p className="cart-item-price">
                      {formatPrice(product.price ?? 0)}
                    </p>

                    <div
                      className={
                        inStock
                          ? 'cart-item-stock'
                          : 'cart-item-stock cart-item-stock-unavailable'
                      }
                    >
                      {inStock ? (
                        <>
                          <span className="cart-stock-dot" />
                          <span>
                            {isArabic
                              ? `المخزون المتوفر: ${stock} — في سلتكم: ${quantity}`
                              : `Available stock: ${stock} — In your cart: ${quantity}`}
                          </span>
                        </>
                      ) : (
                        <span>
                          {isArabic
                            ? 'هذا المنتج غير متوفر حالياً'
                            : 'This product is currently out of stock'}
                        </span>
                      )}
                    </div>

                    {inStock && maxReached && (
                      <p className="cart-stock-note">
                        {isArabic
                          ? 'وصلتم إلى الحد الأقصى للكمية المتوفرة.'
                          : 'You have reached the available stock limit.'}
                      </p>
                    )}

                    <div className="cart-item-controls">
                      <div className="cart-quantity">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, quantity - 1)
                          }
                          aria-label={
                            isArabic ? 'تقليل الكمية' : 'Decrease quantity'
                          }
                        >
                          <Minus size={15} />
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          disabled={!inStock || maxReached}
                          onClick={() =>
                            updateQuantity(product.id, quantity + 1)
                          }
                          aria-label={
                            isArabic ? 'زيادة الكمية' : 'Increase quantity'
                          }
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="cart-remove-button"
                        onClick={() => removeFromCart(product.id)}
                      >
                        <Trash2 size={15} />
                        {isArabic ? 'حذف' : 'Remove'}
                      </button>
                    </div>
                  </div>

                  <p className="cart-item-total">
                    {formatPrice((product.price ?? 0) * quantity)}
                  </p>
                </article>
              )
            })}

            <button
              type="button"
              className="cart-clear-button"
              onClick={clearCart}
            >
              {isArabic ? 'إفراغ السلة' : 'Clear Cart'}
            </button>
          </div>

          <aside className="cart-summary">
            <h2>{isArabic ? 'ملخص الطلب' : 'Order Summary'}</h2>

            <div className="cart-summary-row">
              <span>{isArabic ? 'عدد القطع' : 'Items'}</span>
              <span>{itemCount}</span>
            </div>

            <div className="cart-summary-row cart-subtotal">
              <span>{isArabic ? 'المجموع' : 'Subtotal'}</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <p className="cart-shipping-note">
              {isArabic
                ? 'سيتم تحديد تكلفة التوصيل عند تأكيد الطلب.'
                : 'Delivery charges will be confirmed during checkout.'}
            </p>

           <Link to="/checkout" className="cart-checkout-button">
  {isArabic ? 'إتمام الطلب' : 'Proceed to Checkout'}
</Link>

            <Link to="/products" className="cart-continue-link">
              {isArabic ? 'متابعة التسوق' : 'Continue Shopping'}
            </Link>
          </aside>
        </section>
      )}
    </main>
  )
}
