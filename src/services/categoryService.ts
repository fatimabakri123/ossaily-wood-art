
import { supabase } from '../lib/supabase'
import type { Category } from '../types/database'

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Failed to fetch categories:', error.message)
    throw new Error(error.message)
  }

  return (data ?? []) as Category[]
}
