import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, MessageCircle } from 'lucide-react'
import './CustomRequest.css'

type Language = 'en' | 'ar'

export default function CustomRequest({ language }: { language: Language }) {
  const isArabic = language === 'ar'

  const [form, setForm] = useState({
    product: '',
    size: '',
    finish: '',
    personalization: '',
    details: '',
  })

  const update = (field: keyof typeof form, value: string) => {
    setForm(current => ({ ...current, [field]: value }))
  }

  const sendRequest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const message = [
      'Hello Ossaily Wood Art! I would like to request a custom piece.',
      '',
      `Product: ${form.product}`,
      `Size: ${form.size}`,
      `Wood finish: ${form.finish}`,
      `Name / Text: ${form.personalization || 'Not specified'}`,
      `Additional details: ${form.details || 'Not specified'}`,
    ].join('\n')

    const url = `https://wa.me/96178948008?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="custom-request-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="custom-request-inner">
        <Link to="/" className="custom-back-link">
          <ArrowLeft size={17} />
          {isArabic ? 'العودة إلى الرئيسية' : 'Back to Home'}
        </Link>

        <header className="custom-request-heading">
          <span className="lux-eyebrow">
            {isArabic ? 'صُنعت خصيصاً لكم' : 'MADE JUST FOR YOU'}
          </span>
          <h1>
            {isArabic ? 'لنصنع فكرتكم معاً.' : 'Let’s Create Something Special.'}
          </h1>
          <p>
            {isArabic
              ? 'أخبرونا عن القطعة التي تتخيلونها، واختاروا التفاصيل التي تناسب ذوقكم.'
              : 'Tell us what you have in mind and choose the details that make your piece uniquely yours.'}
          </p>
        </header>

        <div className="custom-request-layout">
          <form className="custom-request-form" onSubmit={sendRequest}>
            <div className="custom-request-field">
              <label htmlFor="request-product">
                {isArabic ? 'نوع القطعة' : 'Product type'} *
              </label>
              <select
                id="request-product"
                value={form.product}
                onChange={e => update('product', e.target.value)}
                required
              >
                <option value="">{isArabic ? 'اختاروا نوع القطعة' : 'Select product type'}</option>
                <option value="Wooden Wall Art">Wooden Wall Art</option>
                <option value="Personalized Name Sign">Personalized Name Sign</option>
                <option value="Home Decor">Home Décor</option>
                <option value="Custom Design">Custom Design</option>
              </select>
            </div>

            <div className="custom-request-field">
              <label htmlFor="request-size">
                {isArabic ? 'الحجم' : 'Size'} *
              </label>
              <select
                id="request-size"
                value={form.size}
                onChange={e => update('size', e.target.value)}
                required
              >
                <option value="">{isArabic ? 'اختاروا الحجم' : 'Select size'}</option>
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
                <option value="Custom Size">Custom Size</option>
              </select>
            </div>

            <div className="custom-request-field">
              <label htmlFor="request-finish">
                {isArabic ? 'لون وتشطيب الخشب' : 'Wood finish'} *
              </label>
              <select
                id="request-finish"
                value={form.finish}
                onChange={e => update('finish', e.target.value)}
                required
              >
                <option value="">{isArabic ? 'اختاروا التشطيب' : 'Select finish'}</option>
                <option value="Natural Wood">Natural Wood</option>
                <option value="Light Wood">Light Wood</option>
                <option value="Walnut / Dark Wood">Walnut / Dark Wood</option>
                <option value="Custom Finish">Custom Finish</option>
              </select>
            </div>

            <div className="custom-request-field">
              <label htmlFor="request-personalization">
                {isArabic ? 'الاسم أو العبارة المطلوبة' : 'Name or text to personalize'}
              </label>
              <input
                id="request-personalization"
                type="text"
                value={form.personalization}
                onChange={e => update('personalization', e.target.value)}
                placeholder={isArabic ? 'اكتبوا الاسم أو العبارة' : 'Enter a name or phrase'}
              />
            </div>

            <div className="custom-request-field custom-request-full">
              <label htmlFor="request-details">
                {isArabic ? 'تفاصيل إضافية عن التصميم' : 'Additional design details'}
              </label>
              <textarea
                id="request-details"
                rows={5}
                value={form.details}
                onChange={e => update('details', e.target.value)}
                placeholder={
                  isArabic
                    ? 'صفوا فكرتكم والألوان والتفاصيل التي ترغبون بها...'
                    : 'Describe your idea, preferred colors and any other details...'
                }
              />
            </div>

            <button type="submit" className="custom-request-submit">
              <MessageCircle size={19} />
              {isArabic ? 'إرسال الطلب عبر واتساب' : 'Send Request via WhatsApp'}
              <ArrowUpRight size={18} />
            </button>
          </form>

          <aside className="custom-request-image">
            <img
              src="/images/personalized-detail.jpg"
              alt="Personalized wooden artwork"
            />
            <div>
              <span>OSSAILY WOOD ART</span>
              <p>{isArabic ? 'كل قطعة تحكي حكايتكم.' : 'Every piece tells your story.'}</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
