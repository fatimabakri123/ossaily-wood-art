
import { supabase } from './supabase'

export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('categories')
    .select('id')
    .limit(1)

  if (error) {
    console.error('Supabase connection failed:', error.message)
    return false
  }

  console.log('Supabase connection successful!')
  console.log('Categories test result:', data)

  return true
}
