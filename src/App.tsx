﻿import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Menu,
  X,
  Sparkles,
  ExternalLink,
  Music2,
  Phone,
  ShoppingBag,
  ChevronRight,
} from 'lucide-react'
import {
  Link,
  Route,
  Routes,
  Navigate,
  useLocation,
} from 'react-router-dom'

import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import CustomRequest from './pages/CustomRequest'
import Checkout from './pages/Checkout'
import Cart from './pages/Cart'
import AdminGuard from './pages/admin/AdminGuard'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import { useCart } from './context/useCart'
import { getProducts } from './services/productService'
import type { ProductWithCategory } from './types/database'

import ProductCard from './components/ProductCard'

import './App.css'
import './redesign.css'
import './homepage.css'
import './editorial-home.css'

type Language = 'en' | 'ar'

function HomePage({ language }: { language: Language }) {
  const isArabic = language === 'ar'
  const [products, setProducts] = useState<ProductWithCategory[]>([])
  const [loading, setLoading] = useState(true)
useEffect(() => {
    let active = true

    getProducts()
      .then((data) => {
        if (active) {
          const featured = data.filter((product) => product.is_featured)
          setProducts((featured.length ? featured : data).slice(0, 4))
        }
      })
      .catch((error) => {
        console.error('Homepage products could not be loaded:', error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const t = {
    eyebrow: isArabic ? 'فن الخشب برؤية متجددة' : 'THE ART OF WOOD, REIMAGINED',
    title: isArabic
      ? 'حيث يلتقي جمال الخشب بفن التفاصيل.'
      : 'Where Natural Wood Meets Timeless Design.',
    description: isArabic
      ? 'اكتشفوا قطعاً خشبية مميزة، صُنعت بعناية لتضيف الدفء والجمال إلى مساحاتكم.'
      : 'Discover thoughtfully crafted wooden pieces that bring warmth, character and timeless beauty into your space.',
    explore: isArabic ? 'اكتشفوا مجموعتنا' : 'Explore the Collection',
    ourStory: isArabic ? 'قصتنا' : 'Our Story',
    handcrafted: isArabic ? 'صناعة يدوية بكل اهتمام' : 'THOUGHTFULLY HANDCRAFTED',
    scroll: isArabic ? 'اكتشفوا المزيد' : 'SCROLL TO DISCOVER',
    collectionsEyebrow: isArabic ? 'اختاروا ما يلهمكم' : 'CURATED FOR YOUR SPACE',
    collectionsTitle: isArabic ? 'اكتشفوا مجموعاتنا' : 'Explore Our Collections',
    collectionsDescription: isArabic
      ? 'تصاميم خشبية مختارة بعناية لتمنح كل مساحة طابعاً خاصاً.'
      : 'Distinctive wooden creations, thoughtfully selected to make every space feel special.',
    wallArt: isArabic ? 'فن جداري خشبي' : 'Wooden Wall Art',
    decor: isArabic ? 'ديكور منزلي' : 'Home Décor',
    personal: isArabic ? 'قطع مخصصة' : 'Personalized Pieces',
    discover: isArabic ? 'اكتشفوا المجموعة' : 'Discover Collection',
    featuredEyebrow: isArabic ? 'اختياراتنا المميزة' : 'A FEW OF OUR FAVOURITES',
    featuredTitle: isArabic ? 'قطع تستحق أن تكتشفوها' : 'Pieces Worth Discovering',
    featuredDescription: isArabic
      ? 'اكتشفوا بعضاً من تصاميمنا المميزة.'
      : 'Explore a selection of our handcrafted favourites.',
    allProducts: isArabic ? 'عرض كل المنتجات' : 'View All Products',
    loading: isArabic ? 'جارٍ تحميل المنتجات...' : 'Discovering our pieces...',
    empty: isArabic ? 'ستظهر المنتجات هنا قريباً.' : 'Our featured pieces will appear here soon.',
    storyEyebrow: isArabic ? 'حكاية في كل قطعة' : 'A STORY IN EVERY PIECE',
    storyTitle: isArabic
      ? 'ليست مجرد قطعة خشب، بل تفصيل يصنع الفرق.'
      : 'Not Just Wood. A Detail That Makes a Difference.',
    storyDescription: isArabic
      ? 'نؤمن أن جمال القطع يكمن في تفاصيلها. من اختيار الخشب إلى اللمسات النهائية، نصنع تصاميم تجمع بين الطبيعة والحرفية والذوق.'
      : 'We believe beauty lives in the details. From the character of natural wood to the final finishing touches, every piece celebrates craftsmanship, simplicity and thoughtful design.',
    storyButton: isArabic ? 'اكتشفوا عالمنا' : 'Discover Our World',
    customEyebrow: isArabic ? 'فكرتكم، بتفاصيلكم' : 'MADE PERSONAL',
    customTitle: isArabic ? 'لديكم فكرة لقطعة خاصة؟' : 'Imagine It. We Can Create It.',
    customDescription: isArabic
      ? 'شاركونا فكرتكم، ولنصنع معاً قطعة خشبية تعكس ذوقكم وشخصيتكم.'
      : 'Have a special idea in mind? Tell us what you imagine and let’s create something uniquely yours.',
    customButton: isArabic ? 'اطلبوا تصميماً خاصاً' : 'Create Your Custom Piece',
    footerText: isArabic
      ? 'فنّ في الخشب، وحكاية في كل قطعة.'
      : 'Art in Wood. A Story in Every Piece.',
    contact: isArabic ? 'تواصلوا معنا' : 'Get in Touch',
  }


  return (
    <main className="home-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <section className="lux-hero">
        <div className="lux-hero-image">
          <img
            src="/images/hero-entrance.png"
            alt="Warm luxury interior with natural wooden details"
          />
          <div className="lux-hero-image-overlay" />
          <div className="lux-hero-image-caption">
            <span>OSSAILY WOOD ART</span>
            <span>01 — THE COLLECTION</span>
          </div>
        </div>

        <div className="lux-hero-content">
          <div className="lux-hero-topline">
            <span className="lux-small-line" />
            {t.eyebrow}
          </div>

          <h1>{t.title}</h1>

          <p className="lux-hero-description">{t.description}</p>

          <div className="lux-hero-buttons">
            <Link to="/products" className="lux-button lux-button-primary">
              {t.explore}
              <ArrowUpRight size={17} />
            </Link>

            <a href="#our-story" className="lux-button lux-button-text">
              {t.ourStory}
              <ChevronRight size={17} />
            </a>
          </div>

          <div className="lux-hero-bottom">
            <span><Sparkles size={15} /> {t.handcrafted}</span>
            <a href="#collections">{t.scroll} ↓</a>
          </div>
        </div>

        <div className="lux-hero-index">O / W — 2026</div>
      </section>

      <div className="lux-marquee" aria-label="Ossaily Wood Art">
        <div className="lux-marquee-track">
          {Array.from({ length: 4 }).map((_, index) => (
            <span key={index}>
              HANDCRAFTED WITH CARE <i>✳</i> NATURAL BEAUTY <i>✳</i> TIMELESS DESIGN <i>✳</i>
            </span>
          ))}
        </div>
      </div>


      <section className="lux-home-categories">
        <div className="lux-collection-grid-four">

          <Link to="/products?category=wooden-art" className="lux-collection-card-four">
            <div className="lux-collection-image">
              <img src="/images/wood.jpg" alt="Wooden Art" loading="lazy" />
              <span className="lux-collection-number">01</span>
              <span className="lux-collection-arrow"><ArrowUpRight size={22} /></span>
            </div>
            <div className="lux-collection-caption">
              <h3>{isArabic ? 'فن الخشب' : 'Wooden Art'}</h3>
              <span>{t.discover} <ArrowUpRight size={14} /></span>
            </div>
          </Link>

          <Link to="/products?category=wooden-wall-decoration" className="lux-collection-card-four">
            <div className="lux-collection-image">
              <img src="/images/products/wood%20tree.jpg" alt="Wooden Wall Decoration" loading="lazy" />
              <span className="lux-collection-number">02</span>
              <span className="lux-collection-arrow"><ArrowUpRight size={22} /></span>
            </div>
            <div className="lux-collection-caption">
              <h3>{isArabic ? 'ديكورات خشبية للحائط' : 'Wooden Wall Decoration'}</h3>
              <span>{t.discover} <ArrowUpRight size={14} /></span>
            </div>
          </Link>

          <Link to="/products?category=wooden-home-accessories" className="lux-collection-card-four">
            <div className="lux-collection-image">
              <img src="/images/products/tray.jpg" alt="Wooden Home Accessories" loading="lazy" />
              <span className="lux-collection-number">03</span>
              <span className="lux-collection-arrow"><ArrowUpRight size={22} /></span>
            </div>
            <div className="lux-collection-caption">
              <h3>{isArabic ? 'إكسسوارات منزلية خشبية' : 'Wooden Home Accessories'}</h3>
              <span>{t.discover} <ArrowUpRight size={14} /></span>
            </div>
          </Link>

          <Link to="/products?category=custom-made-wooden-designs" className="lux-collection-card-four">
            <div className="lux-collection-image">
              <img src="/images/products/wood%20shelf.jpg" alt="Custom-Made Wooden Designs" loading="lazy" />
              <span className="lux-collection-number">04</span>
              <span className="lux-collection-arrow"><ArrowUpRight size={22} /></span>
            </div>
            <div className="lux-collection-caption">
              <h3>{isArabic ? 'تصاميم خشبية حسب الطلب' : 'Custom-Made Wooden Designs'}</h3>
              <span>{t.discover} <ArrowUpRight size={14} /></span>
            </div>
          </Link>

          <Link to="/products?category=wooden-clocks-functional-art" className="lux-collection-card-four">
            <div className="lux-collection-image">
              <img src="/images/products/clock.jpg" alt="Wooden Clocks and Functional Art" loading="lazy" />
              <span className="lux-collection-number">05</span>
              <span className="lux-collection-arrow"><ArrowUpRight size={22} /></span>
            </div>
            <div className="lux-collection-caption">
              <h3>{isArabic ? 'ساعات وقطع خشبية عملية' : 'Wooden Clocks & Functional Art'}</h3>
              <span>{t.discover} <ArrowUpRight size={14} /></span>
            </div>
          </Link>

          <Link to="/products?category=personalized-wooden-gifts" className="lux-collection-card-four">
            <div className="lux-collection-image">
              <img src="/images/personalized-detail.jpg" alt="Personalized Wooden Gifts" loading="lazy" />
              <span className="lux-collection-number">06</span>
              <span className="lux-collection-arrow"><ArrowUpRight size={22} /></span>
            </div>
            <div className="lux-collection-caption">
              <h3>{isArabic ? 'هدايا خشبية مخصصة' : 'Personalized Wooden Gifts'}</h3>
              <span>{t.discover} <ArrowUpRight size={14} /></span>
            </div>
          </Link>

        </div>
      </section>
      <section className="lux-featured">
        <div className="lux-section-heading">
          <div>
            <span className="lux-eyebrow">{t.featuredEyebrow}</span>
            <h2>{t.featuredTitle}</h2>
          </div>
          <p>{t.featuredDescription}</p>
        </div>

        {loading ? (
          <div className="lux-products-message">{t.loading}</div>
        ) : products.length > 0 ? (
          <div className="lux-featured-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                language={language}
              />
            ))}
          </div>
        ) : (
          <div className="lux-products-message">{t.empty}</div>
        )}

        <div className="lux-featured-footer">
          <Link to="/products" className="lux-outline-button">
            {t.allProducts}
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      <section className="lux-story" id="our-story">
        <div className="lux-story-image">
          <img
            src="/images/craftsmanship.jpg"
            alt="Handcrafted wooden art and craftsmanship"
            loading="lazy"
          />
          <span>THE BEAUTY IS IN THE DETAILS</span>
        </div>

        <div className="lux-story-copy">
          <span className="lux-eyebrow">{t.storyEyebrow}</span>
          <h2>{t.storyTitle}</h2>
          <p>{t.storyDescription}</p>
          <Link to="/products" className="lux-story-link">
            {t.storyButton}
            <ArrowUpRight size={18} />
          </Link>
          <div className="lux-story-signature">Ossaily <span>Wood Art</span></div>
        </div>
      </section>

            <section className="lux-custom-cta">
        <div className="lux-custom-cta-copy">
          <span className="lux-eyebrow">{t.customEyebrow}</span>
          <h2>{t.customTitle}</h2>
          <p>{t.customDescription}</p>
          <Link to="/custom-request" className="lux-button lux-button-primary">
            {t.customButton}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="lux-custom-cta-image">
          <img
            src="/images/personalized-detail.jpg"
            alt="Personalized wooden artwork"
            loading="lazy"
          />
        </div>
      </section>

      <section className="lux-contact-strip">
        <span>{t.contact}</span>
        <a href="https://www.instagram.com/ossayli_wood_art/" target="_blank" rel="noreferrer">
          <ExternalLink size={17} /> Instagram
        </a>
        <a href="https://www.tiktok.com/@ossayli_wood_art" target="_blank" rel="noreferrer">
          <Music2 size={17} /> TikTok
        </a>
        <a href="tel:+96178948008">
          <Phone size={17} /> +961 78 948 008
        </a>
      </section>
    </main>
  )
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en')
  const [menuOpen, setMenuOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)

  const isArabic = language === 'ar'
  const { itemCount } = useCart()
  const location = useLocation()
  const isAdminPath = location.pathname.startsWith('/admin')

  const content = {
    announcement: isArabic
      ? 'قطع خشبية مصمّمة بعناية لتدوم وتبقى جميلة'
      : 'Thoughtfully crafted wood pieces, made to last',
    home: isArabic ? 'الرئيسية' : 'Home',
    products: isArabic ? 'منتجاتنا' : 'Products',
    collection: isArabic ? 'مجموعاتنا' : 'Collections',
    ourStory: isArabic ? 'قصتنا' : 'Our Story',
    contact: isArabic ? 'تواصل معنا' : 'Contact',
    cart: isArabic ? 'السلة' : 'Cart',
    ownerLogin: isArabic ? 'دخول المالك' : 'Owner Login',
    footerText: isArabic
      ? 'فنّ في الخشب، وحكاية في كل قطعة.'
      : 'Art in Wood. A Story in Every Piece.',
  }

  const closeMenu = () => {
    setMenuOpen(false)
    setContactOpen(false)
  }

  const toggleContact = () => setContactOpen((current) => !current)

  return (
    <div className="site-shell" dir={isArabic ? 'rtl' : 'ltr'}>
      {!isAdminPath && (
        <>
          <div className="announcement-bar">
            <span>{content.announcement}</span>
          </div>

          <header className="site-header">
            <Link className="brand-wordmark" to="/" onClick={closeMenu}>
              <img
                className="brand-logo"
                src="/images/ossaily-logo.webp"
                alt="Ossaily Wood Art"
              />
            </Link>

            <button
              className="mobile-menu-toggle"
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <nav className={`main-navigation ${menuOpen ? 'is-open' : ''}`}>
              <Link to="/" onClick={closeMenu}>{content.home}</Link>
              <Link to="/products" onClick={closeMenu}>{content.products}</Link>
              <Link to="/#collections" onClick={closeMenu}>{content.collection}</Link>
              <Link to="/#our-story" onClick={closeMenu}>{content.ourStory}</Link>

              <div className="nav-contact-wrapper">
                <button
                  type="button"
                  className="contact-menu-trigger"
                  onClick={toggleContact}
                  aria-expanded={contactOpen}
                >
                  {content.contact}
                  <span className={`dropdown-arrow ${contactOpen ? 'open' : ''}`}>⌄</span>
                </button>

                {contactOpen && (
                  <div className="contact-dropdown">
                    <a href="https://www.instagram.com/ossayli_wood_art/" target="_blank" rel="noreferrer" onClick={closeMenu}>
                      <ExternalLink size={18} /><span>Instagram</span>
                    </a>
                    <a href="https://www.tiktok.com/@ossayli_wood_art" target="_blank" rel="noreferrer" onClick={closeMenu}>
                      <Music2 size={18} /><span>TikTok</span>
                    </a>
                    <a href="tel:+96178948008" onClick={closeMenu}>
                      <Phone size={18} /><span>+961 78 948 008</span>
                    </a>
                  </div>
                )}
              </div>
            </nav>

            <div className="header-actions">
              <Link to="/cart" className="header-cart-link" onClick={closeMenu}>
                <ShoppingBag size={19} />
                <span>{content.cart}</span>
                <span className="cart-count">{itemCount}</span>
              </Link>              <Link to="/admin/login" className="owner-login-link" onClick={closeMenu}>
                {content.ownerLogin}
              </Link>

              <button
                className="language-toggle"
                type="button"
                onClick={() => {
                  setLanguage(isArabic ? 'en' : 'ar')
                  setContactOpen(false)
                }}
                aria-label="Change language"
              >
                {isArabic ? 'EN' : 'عربي'}
              </button>
            </div>
          </header>
        </>
      )}

      <Routes>
        <Route path="/" element={<HomePage language={language} />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<AdminGuard />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
        <Route path="/custom-request" element={<CustomRequest language={language} />} />
        <Route path="/products" element={<Products language={language} />} />
        <Route path="/products/:slug" element={<ProductDetails language={language} />} />
        <Route path="/cart" element={<Cart language={language} />} />
        <Route path="/checkout" element={<Checkout language={language} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isAdminPath && (
        <footer className="site-footer">
          <Link className="brand-wordmark footer-brand" to="/">
            <span className="brand-name">OSSAILY</span>
            <span className="brand-subtitle">WOOD ART</span>
          </Link>
          <p>{content.footerText}</p>
          <span>© 2026 Ossaily Wood Art</span>
        </footer>
      )}
    </div>
  )
}
