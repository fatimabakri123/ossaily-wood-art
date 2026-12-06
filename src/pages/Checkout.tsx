
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, LockKeyhole } from 'lucide-react'
import { useCart } from '../context/useCart'
import { supabase } from '../lib/supabase'

type CheckoutProps = {
  language?: 'en' | 'ar'
}

type PaymentMethod = 'cash_on_delivery' | 'whish'

type CustomerDetails = {
  name: string
  phone: string
  email: string
  country: string
  city: string
  area: string
  street: string
  building: string
  apartment: string
  delivery_notes: string
}

type CreateOrderResponse = {
  success: boolean
  order_number?: string
  order_id?: string
  subtotal?: number
  shipping_fee?: number
  total?: number
  currency?: string
  payment_status?: string
  status?: string
  error?: string
}

const DELIVERY_FEE = 5

const initialCustomer: CustomerDetails = {
  name: '',
  phone: '',
  email: '',
  country: 'Lebanon',
  city: '',
  area: '',
  street: '',
  building: '',
  apartment: '',
  delivery_notes: '',
}

export default function Checkout({ language = 'en' }: CheckoutProps) {
  const isArabic = language === 'ar'
  const { items, subtotal, clearCart } = useCart()

  const [customer, setCustomer] =
    useState<CustomerDetails>(initialCustomer)

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('cash_on_delivery')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [orderNumber, setOrderNumber] = useState('')

  const total = subtotal + DELIVERY_FEE

  const formatPrice = (price: number) =>
    new Intl.NumberFormat(isArabic ? 'ar-LB' : 'en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)

  const updateCustomer = (
    field: keyof CustomerDetails,
    value: string,
  ) => {
    setCustomer((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage('')

    if (items.length === 0) {
      setErrorMessage(
        isArabic
          ? 'سلة المشتريات فارغة.'
          : 'Your cart is empty.',
      )
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        customer: {
          name: customer.name.trim(),
          phone: customer.phone.trim(),
          email: customer.email.trim() || null,
          country: customer.country.trim(),
          city: customer.city.trim(),
          area: customer.area.trim() || null,
          street: customer.street.trim(),
          building: customer.building.trim() || null,
          apartment: customer.apartment.trim() || null,
          delivery_notes: customer.delivery_notes.trim() || null,
        },
        items: items.map(({ product, quantity }) => ({
          product_id: product.id,
          quantity,
        })),
        payment_method: paymentMethod,
      }

      const { data, error } =
        await supabase.functions.invoke<CreateOrderResponse>(
          'create-order',
          { body: payload },
        )

      if (error) {
        throw new Error(
          isArabic
            ? 'تعذّر إرسال الطلب. يرجى المحاولة مجدداً.'
            : 'We could not submit your order. Please try again.',
        )
      }

      if (!data?.success || !data.order_number) {
        throw new Error(
          data?.error ||
            (isArabic
              ? 'لم نتمكن من إنشاء الطلب.'
              : 'The order could not be created.'),
        )
      }

      clearCart()
      setOrderNumber(data.order_number)
    } catch (error) {
      console.error('Checkout error:', error)

      setErrorMessage(
        error instanceof Error
          ? error.message
          : isArabic
            ? 'حدث خطأ غير متوقع. يرجى المحاولة مجدداً.'
            : 'An unexpected error occurred. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (orderNumber) {
    return (
      <main className="checkout-page" dir={isArabic ? 'rtl' : 'ltr'}>
        <section className="checkout-success">
          <CheckCircle2 size={55} strokeWidth={1.3} />

          <p className="checkout-eyebrow">
            {isArabic ? 'تم استلام طلبكم' : 'ORDER RECEIVED'}
          </p>

          <h1>
            {isArabic ? 'شكراً لثقتكم بنا' : 'Thank You for Your Order'}
          </h1>

          <p>
            {isArabic
              ? 'تم إنشاء طلبكم بنجاح. سنعمل على التواصل معكم لتأكيد التفاصيل.'
              : 'Your order has been placed successfully. We will contact you to confirm the details.'}
          </p>

          <div className="checkout-order-number">
            <span>{isArabic ? 'رقم الطلب' : 'Order Number'}</span>
            <strong>{orderNumber}</strong>
          </div>

          <Link to="/products" className="checkout-submit-button">
            {isArabic ? 'متابعة التسوق' : 'Continue Shopping'}
          </Link>
        </section>
      </main>
    )
  }

  if (items.length === 0) {
    return (
      <main className="checkout-page" dir={isArabic ? 'rtl' : 'ltr'}>
        <section className="checkout-empty">
          <h1>{isArabic ? 'سلة المشتريات فارغة' : 'Your Cart Is Empty'}</h1>
          <p>
            {isArabic
              ? 'أضيفوا بعض القطع إلى سلتكم قبل إتمام الطلب.'
              : 'Add some beautiful pieces to your cart before checkout.'}
          </p>
          <Link to="/products" className="checkout-submit-button">
            {isArabic ? 'اكتشاف المنتجات' : 'Explore Products'}
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="checkout-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <header className="checkout-header">
        <p className="checkout-eyebrow">
          {isArabic ? 'خطوة أخيرة' : 'ALMOST THERE'}
        </p>
        <h1>{isArabic ? 'إتمام الطلب' : 'Checkout'}</h1>
        <p>
          {isArabic
            ? 'يرجى إدخال معلومات التوصيل واختيار طريقة الدفع.'
            : 'Enter your delivery details and choose your payment method.'}
        </p>
      </header>

      <form className="checkout-layout" onSubmit={handleSubmit}>
        <div className="checkout-form-column">
          <section className="checkout-section">
            <h2>{isArabic ? 'معلومات التواصل' : 'Contact Information'}</h2>

            <div className="checkout-field">
              <label htmlFor="customer-name">
                {isArabic ? 'الاسم الكامل *' : 'Full Name *'}
              </label>
              <input
                id="customer-name"
                type="text"
                autoComplete="name"
                required
                maxLength={120}
                value={customer.name}
                onChange={(event) => updateCustomer('name', event.target.value)}
              />
            </div>

            <div className="checkout-field-grid">
              <div className="checkout-field">
                <label htmlFor="customer-phone">
                  {isArabic ? 'رقم الهاتف *' : 'Phone Number *'}
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={30}
                  value={customer.phone}
                  onChange={(event) => updateCustomer('phone', event.target.value)}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="customer-email">
                  {isArabic ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <input
                  id="customer-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={customer.email}
                  onChange={(event) => updateCustomer('email', event.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="checkout-section">
            <h2>{isArabic ? 'عنوان التوصيل' : 'Delivery Address'}</h2>

            <div className="checkout-field">
              <label htmlFor="customer-country">
                {isArabic ? 'البلد *' : 'Country *'}
              </label>
              <input
                id="customer-country"
                type="text"
                autoComplete="country-name"
                required
                maxLength={100}
                value={customer.country}
                onChange={(event) => updateCustomer('country', event.target.value)}
              />
            </div>

            <div className="checkout-field-grid">
              <div className="checkout-field">
                <label htmlFor="customer-city">
                  {isArabic ? 'المدينة *' : 'City *'}
                </label>
                <input
                  id="customer-city"
                  type="text"
                  autoComplete="address-level2"
                  required
                  maxLength={100}
                  value={customer.city}
                  onChange={(event) => updateCustomer('city', event.target.value)}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="customer-area">
                  {isArabic ? 'المنطقة' : 'Area'}
                </label>
                <input
                  id="customer-area"
                  type="text"
                  maxLength={120}
                  value={customer.area}
                  onChange={(event) => updateCustomer('area', event.target.value)}
                />
              </div>
            </div>

            <div className="checkout-field">
              <label htmlFor="customer-street">
                {isArabic ? 'الشارع *' : 'Street *'}
              </label>
              <input
                id="customer-street"
                type="text"
                autoComplete="street-address"
                required
                maxLength={200}
                value={customer.street}
                onChange={(event) => updateCustomer('street', event.target.value)}
              />
            </div>

            <div className="checkout-field-grid">
              <div className="checkout-field">
                <label htmlFor="customer-building">
                  {isArabic ? 'المبنى' : 'Building'}
                </label>
                <input
                  id="customer-building"
                  type="text"
                  maxLength={100}
                  value={customer.building}
                  onChange={(event) => updateCustomer('building', event.target.value)}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="customer-apartment">
                  {isArabic ? 'الشقة' : 'Apartment'}
                </label>
                <input
                  id="customer-apartment"
                  type="text"
                  maxLength={100}
                  value={customer.apartment}
                  onChange={(event) => updateCustomer('apartment', event.target.value)}
                />
              </div>
            </div>

            <div className="checkout-field">
              <label htmlFor="delivery-notes">
                {isArabic ? 'ملاحظات التوصيل' : 'Delivery Notes'}
              </label>
              <textarea
                id="delivery-notes"
                rows={3}
                maxLength={500}
                value={customer.delivery_notes}
                onChange={(event) => updateCustomer('delivery_notes', event.target.value)}
              />
            </div>
          </section>

          <section className="checkout-section">
            <h2>{isArabic ? 'طريقة الدفع' : 'Payment Method'}</h2>

            <label className="checkout-payment-option">
              <input
                type="radio"
                name="payment-method"
                value="cash_on_delivery"
                checked={paymentMethod === 'cash_on_delivery'}
                onChange={() => setPaymentMethod('cash_on_delivery')}
              />
              <span>
                <strong>
                  {isArabic ? 'الدفع نقداً عند الاستلام' : 'Cash on Delivery'}
                </strong>
                <small>
                  {isArabic
                    ? 'ادفعوا عند وصول الطلب.'
                    : 'Pay when your order arrives.'}
                </small>
              </span>
            </label>

            <label className="checkout-payment-option">
              <input
                type="radio"
                name="payment-method"
                value="whish"
                checked={paymentMethod === 'whish'}
                onChange={() => setPaymentMethod('whish')}
              />
              <span>
                <strong>Whish</strong>
                <small>
                  {isArabic
                    ? 'سيتم التواصل معكم لإتمام الدفع عبر Whish.'
                    : 'We will contact you with instructions to complete your Whish payment.'}
                </small>
              </span>
            </label>
          </section>
        </div>

        <aside className="checkout-summary">
          <h2>{isArabic ? 'ملخص الطلب' : 'Order Summary'}</h2>

          <div className="checkout-summary-items">
            {items.map(({ product, quantity }) => (
              <div className="checkout-summary-item" key={product.id}>
                <span>
                  {isArabic ? product.name_ar : product.name_en}
                  {' × '}
                  {quantity}
                </span>
                <strong>
                  {formatPrice((product.price ?? 0) * quantity)}
                </strong>
              </div>
            ))}
          </div>

          <div className="checkout-summary-row">
            <span>{isArabic ? 'المجموع الفرعي' : 'Subtotal'}</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <div className="checkout-summary-row">
            <span>{isArabic ? 'رسوم التوصيل' : 'Delivery Fee'}</span>
            <strong>{formatPrice(DELIVERY_FEE)}</strong>
          </div>

          <div className="checkout-summary-row checkout-total">
            <span>{isArabic ? 'الإجمالي' : 'Total'}</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          {errorMessage && (
            <p className="checkout-error" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="checkout-submit-button"
            disabled={isSubmitting || items.length === 0}
          >
            {isSubmitting
              ? isArabic ? 'جارٍ إرسال الطلب...' : 'Placing Order...'
              : isArabic ? 'تأكيد الطلب' : 'Place Order'}
          </button>

          <p className="checkout-secure-note">
            <LockKeyhole size={14} />
            {isArabic
              ? 'تتم معالجة الطلب بشكل آمن.'
              : 'Your order is processed securely.'}
          </p>

          <Link to="/cart" className="checkout-back-link">
            {isArabic ? 'العودة إلى السلة' : 'Back to Cart'}
          </Link>
        </aside>
      </form>
    </main>
  )
}
