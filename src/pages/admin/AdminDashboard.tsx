import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import './AdminDashboard.css'

type Tab = 'overview' | 'products' | 'orders' | 'categories' | 'requests'

type ProductForm = {
  name_en: string
  name_ar: string
  slug: string
  description_en: string
  description_ar: string
  price: string
  currency: string
  stock_quantity: string
  category_id: string
  is_available: boolean
  is_active: boolean
  is_featured: boolean
  image_files: File[]
}

type ProductImage = {
  id: string
  image_url: string
  display_order: number
  is_primary?: boolean
}

type Product = {
  id: string
  name_en: string
  name_ar: string
  slug: string
  description_en?: string | null
  description_ar?: string | null
  price: number | null
  currency: string
  stock_quantity: number
  category_id: string | null
  is_available: boolean
  is_active: boolean
  is_featured: boolean
  product_images?: ProductImage[]
}

type Category = {
  id: string
  name_en: string
  name_ar: string
  slug: string
  is_active: boolean
  display_order: number
}

type OrderItem = {
  id: string
  product_name_en: string
  quantity: number
  unit_price: number
  line_total: number
}

type Order = {
  id: string
  order_number: string
  customer_name: string
  customer_phone: string | null
  customer_email?: string | null
  created_at: string
  status: string
  payment_status: string
  payment_method: string
  currency: string
  subtotal: number
  shipping_fee: number
  total: number
  shipping_street?: string | null
  shipping_building?: string | null
  shipping_apartment?: string | null
  shipping_area?: string | null
  shipping_city?: string | null
  shipping_country?: string | null
  delivery_notes?: string | null
  order_items: OrderItem[]
}

type CustomRequest = {
  id: string
  customer_name: string
  phone: string
  email?: string | null
  description: string
  status: string
  created_at: string
  reference_image_url?: string | null
}

const emptyProduct: ProductForm = {
  name_en: '',
  name_ar: '',
  slug: '',
  description_en: '',
  description_ar: '',
  price: '',
  currency: 'USD',
  stock_quantity: '0',
  category_id: '',
  is_available: true,
  is_active: true,
  is_featured: false,
  image_files: [],
}

const orderStatuses = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]

const paymentStatuses = ['pending', 'paid', 'failed', 'refunded']

const requestStatuses = [
  'new',
  'reviewing',
  'quoted',
  'approved',
  'rejected',
  'completed',
]

const money = (amount: number | string | null, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(Number(amount || 0))

const dateText = (value: string) =>
  new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

const titleCase = (value: string) =>
  value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())

const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function AdminDashboard() {
  const navigate = useNavigate()

  const [tab, setTab] = useState<Tab>('overview')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [requests, setRequests] = useState<CustomRequest[]>([])

  const [productModal, setProductModal] = useState(false)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [productForm, setProductForm] = useState<ProductForm>(emptyProduct)
  const [productSearch, setProductSearch] = useState('')
  const [existingImages, setExistingImages] = useState<ProductImage[]>([])

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [categoryNameEn, setCategoryNameEn] = useState('')
  const [categoryNameAr, setCategoryNameAr] = useState('')

  // Load all dashboard data.
  // All state updates happen AFTER the database requests finish.
  const loadAll = useCallback(async () => {
    try {
      const [
        productResult,
        categoryResult,
        orderResult,
        requestResult,
      ] = await Promise.all([
        supabase
          .from('products')
          .select('*, product_images(*)')
          .order('created_at', { ascending: false }),

        supabase
          .from('categories')
          .select('*')
          .order('display_order'),

        supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false }),

        supabase
          .from('custom_requests')
          .select('*')
          .order('created_at', { ascending: false }),
      ])

      const firstError =
        productResult.error ||
        categoryResult.error ||
        orderResult.error ||
        requestResult.error

      setError(firstError?.message ?? '')

      setProducts((productResult.data ?? []) as Product[])
      setCategories((categoryResult.data ?? []) as Category[])
      setOrders((orderResult.data ?? []) as Order[])
      setRequests((requestResult.data ?? []) as CustomRequest[])
    } catch (loadError) {
      const errorMessage =
        loadError instanceof Error
          ? loadError.message
          : 'Could not load dashboard data.'

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial dashboard loading.
  useEffect(() => {
  const timer = window.setTimeout(() => {
    void loadAll()
  }, 0)

  return () => {
    window.clearTimeout(timer)
  }
}, [loadAll])

  const stats = useMemo(
    () => ({
      products: products.length,
      activeProducts: products.filter((item) => item.is_active).length,
      orders: orders.length,
      pendingOrders: orders.filter((item) => item.status === 'pending').length,
      revenue: orders
        .filter((item) => item.payment_status === 'paid')
        .reduce((sum, item) => sum + Number(item.total || 0), 0),
      requests: requests.filter((item) => item.status === 'new').length,
    }),
    [products, orders, requests],
  )

  const filteredProducts = products.filter((product) => {
    const search = productSearch.toLowerCase()

    return (
      product.name_en?.toLowerCase().includes(search) ||
      product.name_ar?.toLowerCase().includes(search) ||
      product.slug?.toLowerCase().includes(search)
    )
  })

  const logout = async () => {
    await supabase.auth.signOut()
    navigate('/admin/login', { replace: true })
  }

  const openNewProduct = () => {
    setEditingProductId(null)
    setProductForm(emptyProduct)
    setExistingImages([])
    setProductModal(true)
    setMessage('')
    setError('')
  }

  const openEditProduct = (product: Product) => {
    setEditingProductId(product.id)

    setExistingImages(
      [...(product.product_images || [])].sort(
        (a, b) => a.display_order - b.display_order,
      ),
    )

    setProductForm({
      name_en: product.name_en || '',
      name_ar: product.name_ar || '',
      slug: product.slug || '',
      description_en: product.description_en || '',
      description_ar: product.description_ar || '',
      price: product.price == null ? '' : String(product.price),
      currency: product.currency || 'USD',
      stock_quantity: String(product.stock_quantity ?? 0),
      category_id: product.category_id || '',
      is_available: Boolean(product.is_available),
      is_active: Boolean(product.is_active),
      is_featured: Boolean(product.is_featured),
      image_files: [],
    })

    setProductModal(true)
    setMessage('')
    setError('')
  }

  const saveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    const slug = productForm.slug.trim() || slugify(productForm.name_en)
    const selectedFiles = productForm.image_files

    if (!slug) {
      setError('Please enter an English product name or slug.')
      setSaving(false)
      return
    }

    if (productForm.price && Number(productForm.price) < 0) {
      setError('Price cannot be negative.')
      setSaving(false)
      return
    }

    if (
      !Number.isInteger(Number(productForm.stock_quantity)) ||
      Number(productForm.stock_quantity) < 0
    ) {
      setError(
        'Stock quantity must be a whole number equal to or greater than zero.',
      )
      setSaving(false)
      return
    }

    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']

    const invalidImage = selectedFiles.find(
      (file) =>
        !allowedImageTypes.includes(file.type) ||
        file.size > 5 * 1024 * 1024,
    )

    if (invalidImage) {
      setError(
        !allowedImageTypes.includes(invalidImage.type)
          ? `"${invalidImage.name}" must be JPG, PNG or WEBP.`
          : `"${invalidImage.name}" is larger than 5 MB.`,
      )
      setSaving(false)
      return
    }

    const payload = {
      name_en: productForm.name_en.trim(),
      name_ar: productForm.name_ar.trim(),
      slug,
      description_en: productForm.description_en.trim() || null,
      description_ar: productForm.description_ar.trim() || null,
      price: productForm.price === '' ? null : Number(productForm.price),
      currency: productForm.currency,
      stock_quantity: Number(productForm.stock_quantity),
      category_id: productForm.category_id || null,
      is_available: productForm.is_available,
      is_active: productForm.is_active,
      is_featured: productForm.is_featured,
      updated_at: new Date().toISOString(),
    }

    let productId = editingProductId

    try {
      if (editingProductId) {
        const { error: updateError } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingProductId)

        if (updateError) {
          setError(updateError.message)
          setSaving(false)
          return
        }
      } else {
        const { data, error: insertError } = await supabase
          .from('products')
          .insert(payload)
          .select('id')
          .single()

        if (insertError || !data) {
          setError(insertError?.message || 'Could not create product.')
          setSaving(false)
          return
        }

        productId = data.id
      }

      if (productId && selectedFiles.length > 0) {
        const uploadedRows: {
          product_id: string
          image_url: string
          display_order: number
          is_primary: boolean
        }[] = []

        for (let index = 0; index < selectedFiles.length; index++) {
          const file = selectedFiles[index]

          const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
          const path = `${productId}/${crypto.randomUUID()}.${extension}`

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(path, file, {
              contentType: file.type,
              upsert: false,
            })

          if (uploadError) {
            setError(`Image upload failed: ${uploadError.message}`)
            setSaving(false)
            return
          }

          const { data: publicUrlData } = supabase.storage
            .from('product-images')
            .getPublicUrl(path)

          uploadedRows.push({
            product_id: productId,
            image_url: publicUrlData.publicUrl,
            display_order: existingImages.length + index,
            is_primary: existingImages.length === 0 && index === 0,
          })
        }

        const { error: imageError } = await supabase
          .from('product_images')
          .insert(uploadedRows)

        if (imageError) {
          setError(
            `Images uploaded, but image records could not be saved: ${imageError.message}`,
          )
          setSaving(false)
          await loadAll()
          return
        }
      }

      setProductModal(false)
      setProductForm(emptyProduct)

      setMessage(
        editingProductId
          ? 'Product updated successfully.'
          : 'Product created successfully.',
      )

      await loadAll()
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save product.',
      )
    } finally {
      setSaving(false)
    }
  }

  const deleteProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `Permanently delete "${product.name_en}"? This action cannot be undone.`,
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id)

    if (deleteError) {
      setError(`Could not delete product: ${deleteError.message}`)
      return
    }

    setMessage('Product deleted.')
    await loadAll()
  }

  // Update order status and prepare a WhatsApp message for the customer.
  const updateOrder = async (
    orderId: string,
    field: 'status' | 'payment_status',
    value: string,
  ) => {
    setError('')
    setMessage('')

    const order = orders.find((item) => item.id === orderId)

    if (!order) {
      setError('Order not found. Please refresh the dashboard.')
      return
    }

    // Open a tab immediately to avoid browser popup blocking.
    // Payment status changes do not open WhatsApp.
    const whatsappTab =
      field === 'status' ? window.open('about:blank', '_blank') : null

    const { error: updateError } = await supabase
      .from('orders')
      .update({
        [field]: value,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)

    if (updateError) {
      whatsappTab?.close()
      setError(updateError.message)
      return
    }

    setSelectedOrder((current) =>
      current?.id === orderId
        ? { ...current, [field]: value }
        : current,
    )

    setMessage('Order updated successfully.')

    await loadAll()

    if (field !== 'status') return

    if (!order.customer_phone) {
      whatsappTab?.close()
      setMessage('Order updated, but the customer phone number is missing.')
      return
    }

    let phone = String(order.customer_phone).replace(/\D/g, '')

    if (phone.startsWith('00')) {
      phone = phone.slice(2)
    }

    // Convert Lebanese local numbers to international format.
    if (phone.startsWith('0')) {
      phone = `961${phone.slice(1)}`
    }

    if (phone.length < 8) {
      whatsappTab?.close()
      setMessage('Order updated, but the customer phone number is invalid.')
      return
    }

    const statusMessages: Record<string, string> = {
      pending:
        'We have received your order and it is awaiting confirmation.',
      confirmed: 'Great news! Your order has been confirmed.',
      processing: 'Your order is now being prepared with care.',
      shipped: 'Your order has been shipped and is on its way to you!',
      delivered: 'Your order has been delivered. We hope you love it!',
      cancelled:
        'Your order has been cancelled. Please contact us if you have any questions.',
    }

    const customerName = order.customer_name || 'Customer'
    const orderNumber = order.order_number || order.id

    const statusMessage =
      statusMessages[value] || `Your order status is now ${value}.`

    const whatsappMessage =
      `Hello ${customerName}! 🌿\n\n` +
      `Update about your Ossaily Wood Art order #${orderNumber}:\n\n` +
      `${statusMessage}\n\n` +
      `Thank you for choosing Ossaily Wood Art! 🤎`

    const whatsappUrl =
      `https://wa.me/${phone}?text=${encodeURIComponent(whatsappMessage)}`

    if (whatsappTab) {
      whatsappTab.location.href = whatsappUrl
    } else {
      setMessage(
        'Order updated. Please allow pop-ups in your browser to open WhatsApp.',
      )
    }
  }

  const addCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    const nameEn = categoryNameEn.trim()
    const nameAr = categoryNameAr.trim()

    const { error: insertError } = await supabase.from('categories').insert({
      name_en: nameEn,
      name_ar: nameAr,
      slug: slugify(nameEn),
      is_active: true,
      display_order: categories.length,
    })

    if (insertError) {
      setError(insertError.message)
    } else {
      setCategoryNameEn('')
      setCategoryNameAr('')
      setMessage('Category created.')
      await loadAll()
    }

    setSaving(false)
  }

  const toggleCategory = async (category: Category) => {
    const { error: updateError } = await supabase
      .from('categories')
      .update({
        is_active: !category.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq('id', category.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setMessage('Category updated.')
      await loadAll()
    }
  }

  const updateRequestStatus = async (
    requestId: string,
    status: string,
  ) => {
    const { error: updateError } = await supabase
      .from('custom_requests')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', requestId)

    if (updateError) {
      setError(updateError.message)
    } else {
      setMessage('Custom request updated.')
      await loadAll()
    }
  }

  const navItems: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '⌂' },
    { id: 'products', label: 'Products', icon: '▤' },
    { id: 'orders', label: 'Orders', icon: '▣' },
    { id: 'categories', label: 'Categories', icon: '◇' },
    { id: 'requests', label: 'Custom Requests', icon: '✧' },
  ]

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span>OSSAILY</span>
          <small>WOOD ART · OWNER</small>
        </div>

        <nav className="admin-side-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={tab === item.id ? 'active' : ''}
              onClick={() => {
                setTab(item.id)
                setMessage('')
                setError('')
              }}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              {item.label}

              {item.id === 'orders' && stats.pendingOrders > 0 && (
                <span className="admin-nav-count">
                  {stats.pendingOrders}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <button onClick={() => void loadAll()}>↻ Refresh data</button>
          <button onClick={() => void logout()}>↪ Sign out</button>
          <a href="/">← Back to store</a>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-page-header">
          <div>
            <span className="admin-eyebrow">
              OSSAILY WOOD ART / OWNER PANEL
            </span>
            <h1>{navItems.find((item) => item.id === tab)?.label}</h1>
          </div>

          <div className="admin-header-right">
            <span className="admin-owner-label">OWNER ACCESS</span>
            <button
              className="admin-refresh"
              onClick={() => void loadAll()}
            >
              Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className="admin-alert admin-alert-error">{error}</div>
        )}

        {message && (
          <div className="admin-alert admin-alert-success">{message}</div>
        )}

        {loading ? (
          <div className="admin-empty">Loading your store data...</div>
        ) : (
          <>
            {tab === 'overview' && (
              <>
                <section className="admin-welcome">
                  <div>
                    <span>YOUR STORE AT A GLANCE</span>
                    <h2>Welcome back</h2>
                    <p>
                      Manage your products, orders and customer requests
                      from one place.
                    </p>
                  </div>

                  <button
                    className="admin-primary-button"
                    onClick={openNewProduct}
                  >
                    + Add product
                  </button>
                </section>

                <section className="admin-stats">
                  <article>
                    <span>Total products</span>
                    <strong>{stats.products}</strong>
                    <small>{stats.activeProducts} visible in store</small>
                  </article>

                  <article>
                    <span>Total orders</span>
                    <strong>{stats.orders}</strong>
                    <small>
                      {stats.pendingOrders} awaiting confirmation
                    </small>
                  </article>

                  <article>
                    <span>Paid revenue</span>
                    <strong>{money(stats.revenue)}</strong>
                    <small>Based on paid orders</small>
                  </article>

                  <article>
                    <span>New custom requests</span>
                    <strong>{stats.requests}</strong>
                    <small>Waiting for review</small>
                  </article>
                </section>

                <section className="admin-overview-grid">
                  <article className="admin-panel">
                    <div className="admin-panel-heading">
                      <h2>Recent orders</h2>
                      <button onClick={() => setTab('orders')}>
                        View all →
                      </button>
                    </div>

                    {orders.slice(0, 5).length === 0 ? (
                      <p className="admin-muted">No orders yet.</p>
                    ) : (
                      orders.slice(0, 5).map((order) => (
                        <button
                          className="admin-recent-row"
                          key={order.id}
                          onClick={() => {
                            setSelectedOrder(order)
                            setTab('orders')
                          }}
                        >
                          <span>
                            <strong>#{order.order_number}</strong>
                            <small>{order.customer_name}</small>
                          </span>

                          <span>
                            <strong>
                              {money(order.total, order.currency)}
                            </strong>
                            <small>{titleCase(order.status)}</small>
                          </span>
                        </button>
                      ))
                    )}
                  </article>

                  <article className="admin-panel">
                    <div className="admin-panel-heading">
                      <h2>Store shortcuts</h2>
                    </div>

                    <button
                      className="admin-shortcut"
                      onClick={() => setTab('products')}
                    >
                      Manage products <span>→</span>
                    </button>

                    <button
                      className="admin-shortcut"
                      onClick={() => setTab('orders')}
                    >
                      Review orders <span>→</span>
                    </button>

                    <button
                      className="admin-shortcut"
                      onClick={() => setTab('categories')}
                    >
                      Manage categories <span>→</span>
                    </button>

                    <button
                      className="admin-shortcut"
                      onClick={() => setTab('requests')}
                    >
                      Custom requests <span>→</span>
                    </button>
                  </article>
                </section>
              </>
            )}

            {tab === 'products' && (
              <section className="admin-panel">
                <div className="admin-panel-heading admin-products-heading">
                  <div>
                    <h2>Products</h2>
                    <p className="admin-muted">
                      {products.length} products in your catalogue
                    </p>
                  </div>

                  <button
                    className="admin-primary-button"
                    onClick={openNewProduct}
                  >
                    + Add product
                  </button>
                </div>

                <input
                  className="admin-search"
                  placeholder="Search by product name or slug..."
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                />

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Visibility</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <div className="admin-product-cell">
                              {product.product_images?.[0]?.image_url ? (
                                <img
                                  src={product.product_images[0].image_url}
                                  alt=""
                                />
                              ) : (
                                <div className="admin-image-placeholder">
                                  IMG
                                </div>
                              )}

                              <span>
                                <strong>{product.name_en}</strong>
                                <small>{product.name_ar}</small>
                              </span>
                            </div>
                          </td>

                          <td>
                            {money(product.price, product.currency)}
                          </td>

                          <td>{product.stock_quantity}</td>

                          <td>
                            <span
                              className={`admin-status ${
                                product.is_active && product.is_available
                                  ? 'status-good'
                                  : 'status-muted'
                              }`}
                            >
                              {product.is_active && product.is_available
                                ? 'Visible'
                                : 'Hidden'}
                            </span>
                          </td>

                          <td>
                            <div className="admin-actions">
                              <button
                                onClick={() => openEditProduct(product)}
                              >
                                Edit
                              </button>

                              <button
                                className="admin-danger-text"
                                onClick={() => void deleteProduct(product)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filteredProducts.length === 0 && (
                        <tr>
                          <td colSpan={5} className="admin-empty-cell">
                            No products found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {tab === 'orders' && (
              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>Orders</h2>
                    <p className="admin-muted">
                      Review customer orders and update their progress.
                    </p>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Payment</th>
                        <th>Order status</th>
                        <th>Details</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id}>
                          <td>
                            <strong>#{order.order_number}</strong>
                            <small className="admin-table-sub">
                              {dateText(order.created_at)}
                            </small>
                          </td>

                          <td>
                            {order.customer_name}
                            <small className="admin-table-sub">
                              {order.customer_phone}
                            </small>
                          </td>

                          <td>{money(order.total, order.currency)}</td>

                          <td>
                            <span className="admin-status">
                              {titleCase(order.payment_status)}
                            </span>
                            <small className="admin-table-sub">
                              {titleCase(order.payment_method)}
                            </small>
                          </td>

                          <td>
                            <select
                              className="admin-status-select"
                              value={order.status}
                              onChange={(event) =>
                                void updateOrder(
                                  order.id,
                                  'status',
                                  event.target.value,
                                )
                              }
                            >
                              {orderStatuses.map((status) => (
                                <option key={status} value={status}>
                                  {titleCase(status)}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td>
                            <button
                              className="admin-small-button"
                              onClick={() => setSelectedOrder(order)}
                            >
                              View details
                            </button>
                          </td>
                        </tr>
                      ))}

                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="admin-empty-cell">
                            No orders yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {tab === 'categories' && (
              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>Categories</h2>
                    <p className="admin-muted">
                      Organize the products in your store.
                    </p>
                  </div>
                </div>

                <form
                  className="admin-category-form"
                  onSubmit={addCategory}
                >
                  <label>
                    Category name (English)
                    <input
                      value={categoryNameEn}
                      onChange={(event) =>
                        setCategoryNameEn(event.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Category name (Arabic)
                    <input
                      value={categoryNameAr}
                      onChange={(event) =>
                        setCategoryNameAr(event.target.value)
                      }
                      required
                      dir="rtl"
                    />
                  </label>

                  <button
                    className="admin-primary-button"
                    disabled={saving}
                  >
                    Add category
                  </button>
                </form>

                <div className="admin-category-list">
                  {categories.map((category) => (
                    <div
                      className="admin-category-row"
                      key={category.id}
                    >
                      <span>
                        <strong>{category.name_en}</strong>
                        <small>
                          {category.name_ar} · {category.slug}
                        </small>
                      </span>

                      <span
                        className={`admin-status ${
                          category.is_active
                            ? 'status-good'
                            : 'status-muted'
                        }`}
                      >
                        {category.is_active ? 'Active' : 'Hidden'}
                      </span>

                      <button
                        className="admin-small-button"
                        onClick={() => void toggleCategory(category)}
                      >
                        {category.is_active ? 'Hide' : 'Activate'}
                      </button>
                    </div>
                  ))}

                  {categories.length === 0 && (
                    <p className="admin-muted">
                      No categories created yet.
                    </p>
                  )}
                </div>
              </section>
            )}

            {tab === 'requests' && (
              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>Custom requests</h2>
                    <p className="admin-muted">
                      Review personalized product enquiries.
                    </p>
                  </div>
                </div>

                <div className="admin-request-list">
                  {requests.map((request) => (
                    <article
                      className="admin-request-card"
                      key={request.id}
                    >
                      <div className="admin-request-top">
                        <div>
                          <strong>{request.customer_name}</strong>
                          <small>{dateText(request.created_at)}</small>
                        </div>

                        <select
                          className="admin-status-select"
                          value={request.status}
                          onChange={(event) =>
                            void updateRequestStatus(
                              request.id,
                              event.target.value,
                            )
                          }
                        >
                          {requestStatuses.map((status) => (
                            <option key={status} value={status}>
                              {titleCase(status)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <p>{request.description}</p>

                      <div className="admin-request-contact">
                        <span>{request.phone}</span>

                        {request.email && (
                          <a href={`mailto:${request.email}`}>
                            {request.email}
                          </a>
                        )}
                      </div>

                      {request.reference_image_url && (
                        <a
                          className="admin-reference-link"
                          href={request.reference_image_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View reference image ↗
                        </a>
                      )}
                    </article>
                  ))}

                  {requests.length === 0 && (
                    <p className="admin-muted">
                      No custom requests yet.
                    </p>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </section>

      {selectedOrder && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelectedOrder(null)}
        >
          <section
            className="admin-order-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">ORDER DETAILS</span>
                <h2>#{selectedOrder.order_number}</h2>
              </div>

              <button
                className="admin-modal-close"
                onClick={() => setSelectedOrder(null)}
              >
                ×
              </button>
            </div>

            <div className="admin-order-detail-grid">
              <div>
                <small>Customer</small>
                <strong>{selectedOrder.customer_name}</strong>
              </div>

              <div>
                <small>Phone</small>
                <strong>{selectedOrder.customer_phone}</strong>
              </div>

              <div>
                <small>Email</small>
                <strong>{selectedOrder.customer_email || '—'}</strong>
              </div>

              <div>
                <small>Order date</small>
                <strong>{dateText(selectedOrder.created_at)}</strong>
              </div>
            </div>

            <h3>Delivery address</h3>

            <p className="admin-address">
              {[
                selectedOrder.shipping_street,
                selectedOrder.shipping_building,
                selectedOrder.shipping_apartment,
                selectedOrder.shipping_area,
                selectedOrder.shipping_city,
                selectedOrder.shipping_country,
              ]
                .filter(Boolean)
                .join(', ')}
            </p>

            {selectedOrder.delivery_notes && (
              <p className="admin-muted">
                Notes: {selectedOrder.delivery_notes}
              </p>
            )}

            <h3>Items</h3>

            <div className="admin-order-items">
              {(selectedOrder.order_items || []).map((item) => (
                <div key={item.id}>
                  <span>
                    <strong>{item.product_name_en}</strong>
                    <small>
                      {item.quantity} ×{' '}
                      {money(item.unit_price, selectedOrder.currency)}
                    </small>
                  </span>

                  <strong>
                    {money(item.line_total, selectedOrder.currency)}
                  </strong>
                </div>
              ))}

              {(selectedOrder.order_items || []).length === 0 && (
                <p className="admin-muted">
                  No order items found.
                </p>
              )}
            </div>

            <div className="admin-order-totals">
              <div>
                <span>Subtotal</span>
                <strong>
                  {money(selectedOrder.subtotal, selectedOrder.currency)}
                </strong>
              </div>

              <div>
                <span>Delivery</span>
                <strong>
                  {money(selectedOrder.shipping_fee, selectedOrder.currency)}
                </strong>
              </div>

              <div className="admin-total-line">
                <span>Total</span>
                <strong>
                  {money(selectedOrder.total, selectedOrder.currency)}
                </strong>
              </div>
            </div>

            <div className="admin-order-edit-fields">
              <label>
                Order status
                <select
                  value={selectedOrder.status}
                  onChange={(event) =>
                    void updateOrder(
                      selectedOrder.id,
                      'status',
                      event.target.value,
                    )
                  }
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {titleCase(status)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Payment status
                <select
                  value={selectedOrder.payment_status}
                  onChange={(event) =>
                    void updateOrder(
                      selectedOrder.id,
                      'payment_status',
                      event.target.value,
                    )
                  }
                >
                  {paymentStatuses.map((status) => (
                    <option key={status} value={status}>
                      {titleCase(status)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <p className="admin-muted">
              Payment method: {titleCase(selectedOrder.payment_method)}
            </p>
          </section>
        </div>
      )}

      {productModal && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setProductModal(false)}
        >
          <section
            className="admin-product-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">PRODUCT CATALOGUE</span>
                <h2>
                  {editingProductId ? 'Edit product' : 'Add new product'}
                </h2>
              </div>

              <button
                className="admin-modal-close"
                onClick={() => setProductModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveProduct}>
              <div className="admin-form-grid">
                <label>
                  Product name (English)
                  <input
                    value={productForm.name_en}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        name_en: event.target.value,
                        slug: slugify(event.target.value),
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Product name (Arabic)
                  <input
                    dir="rtl"
                    value={productForm.name_ar}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        name_ar: event.target.value,
                      })
                    }
                    required
                  />
                </label>

                <label>
                  URL slug
                  <input
                    value={productForm.slug}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        slug: slugify(event.target.value),
                      })
                    }
                  />
                </label>

                <label>
                  Category
                  <select
                    value={productForm.category_id}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        category_id: event.target.value,
                      })
                    }
                  >
                    <option value="">Uncategorized</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name_en}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Price
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.price}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        price: event.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Currency
                  <select
                    value={productForm.currency}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        currency: event.target.value,
                      })
                    }
                  >
                    <option value="USD">USD</option>
                    <option value="LBP">LBP</option>
                  </select>
                </label>

                <label>
                  Stock quantity
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={productForm.stock_quantity}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        stock_quantity: event.target.value,
                      })
                    }
                    required
                  />
                </label>
              </div>

              <label className="admin-full-label">
                Description (English)
                <textarea
                  rows={3}
                  value={productForm.description_en}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      description_en: event.target.value,
                    })
                  }
                />
              </label>

              <label className="admin-full-label">
                Description (Arabic)
                <textarea
                  rows={3}
                  dir="rtl"
                  value={productForm.description_ar}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      description_ar: event.target.value,
                    })
                  }
                />
              </label>

              <div className="admin-full-label">
                <label htmlFor="product-image-upload">
                  Product photos
                </label>

                <input
                  id="product-image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      image_files: Array.from(event.target.files || []),
                    })
                  }
                />

                <p className="admin-form-hint">
                  Choose JPG, PNG or WEBP images. Maximum 5 MB per image.
                  You can select multiple photos.
                </p>
              </div>

              {existingImages.length > 0 && (
                <div className="admin-image-preview">
                  <p className="admin-form-hint">
                    Currently saved photos
                  </p>

                  <div>
                    {existingImages.map((image) => (
                      <img
                        key={image.id}
                        src={image.image_url}
                        alt="Product"
                      />
                    ))}
                  </div>
                </div>
              )}

              {productForm.image_files.length > 0 && (
                <div className="admin-image-preview">
                  <p className="admin-form-hint">
                    New photos selected
                  </p>

                  <div>
                    {productForm.image_files.map((image, index) => (
                      <img
                        key={`${image.name}-${index}`}
                        src={URL.createObjectURL(image)}
                        alt={image.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="admin-checkboxes">
                <label>
                  <input
                    type="checkbox"
                    checked={productForm.is_active}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        is_active: event.target.checked,
                      })
                    }
                  />
                  Active on store
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={productForm.is_available}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        is_available: event.target.checked,
                      })
                    }
                  />
                  Available for purchase
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        is_featured: event.target.checked,
                      })
                    }
                  />
                  Featured product
                </label>
              </div>

              <div className="admin-form-actions">
                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={() => setProductModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingProductId
                      ? 'Save changes'
                      : 'Create product'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}