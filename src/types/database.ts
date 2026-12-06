
export type Category = {
  id: string
  name_en: string
  name_ar: string
  slug: string
  description_en: string | null
  description_ar: string | null
  image_url: string | null
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export type Product = {
  id: string
  category_id: string | null
  name_en: string
  name_ar: string
  slug: string
  description_en: string | null
  description_ar: string | null
  price: number | null
  currency: string
  stock_quantity: number
  is_available: boolean
  is_active: boolean
  is_featured: boolean
  created_at: string
  updated_at: string
}

export type ProductImage = {
  id: string
  product_id: string
  image_url: string
  alt_text_en: string | null
  alt_text_ar: string | null
  display_order: number
  is_primary: boolean
  created_at: string
}

export type ProductWithImages = Product & {
  product_images: ProductImage[]
}

export type ProductWithCategory = ProductWithImages & {
  categories: Pick<Category, 'id' | 'name_en' | 'name_ar' | 'slug'> | null
}
