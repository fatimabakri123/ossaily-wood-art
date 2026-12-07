import { supabase } from '../lib/supabase'
import type {
  Category,
  ProductWithCategory,
} from '../types/database'

export async function getCategoryBySlug(
  slug: string
): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (error) {
    console.error('Failed to fetch category:', error.message)
    throw new Error(error.message)
  }

  return data as Category | null
}

export async function getProducts(
  categoryId?: string
): Promise<ProductWithCategory[]> {
  let query = supabase
    .from('products')
    .select(`
      *,
      product_images (*),
      categories (
        id,
        name_en,
        name_ar,
        slug
      )
    `)
    .eq('is_active', true)
    .eq('is_available', true)

  if (categoryId) {
    query = query.eq('category_id', categoryId)
  }

  const { data, error } = await query
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch products:', error.message)
    throw new Error(error.message)
  }

  return (data ?? []) as ProductWithCategory[]
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithCategory | null> {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_images (*),
      categories (
        id,
        name_en,
        name_ar,
        slug
      )
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .eq('is_available', true)
    .maybeSingle()

  if (error) {
    console.error('Failed to fetch product:', error.message)
    throw new Error(error.message)
  }

  return data as ProductWithCategory | null
}
