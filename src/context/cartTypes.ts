
import type { ProductWithCategory } from '../types/database'

export type CartItem = {
  product: ProductWithCategory
  quantity: number
}

export type CartContextType = {
  items: CartItem[]
  itemCount: number
  subtotal: number
  addToCart: (product: ProductWithCategory) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}
