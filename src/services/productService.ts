
import { supabase } from '../lib/supabase'
import type { ProductWithCategory } from '../types/database'

export async function getProducts(): Promise<ProductWithCategory[]> {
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
    .eq('is_active', true)
    .eq('is_available', true)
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
