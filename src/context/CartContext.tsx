import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { CartContext } from './cartContextValue'
import type { CartItem } from './cartTypes'
import type { ProductWithCategory } from '../types/database'

type CartProviderProps = {
  children: ReactNode
}

const CART_STORAGE_KEY = 'ossaily-wood-art-cart'

function loadCart(): CartItem[] {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY)

    if (!savedCart) return []

    const parsed: unknown = JSON.parse(savedCart)

    if (!Array.isArray(parsed)) return []

    return parsed
      .filter((item): item is CartItem => {
        if (!item || typeof item !== 'object') return false

        const cartItem = item as CartItem

        return (
          !!cartItem.product &&
          typeof cartItem.product.id === 'string' &&
          typeof cartItem.quantity === 'number' &&
          Number.isInteger(cartItem.quantity) &&
          cartItem.quantity > 0 &&
          cartItem.product.is_available === true &&
          typeof cartItem.product.stock_quantity === 'number' &&
          cartItem.product.stock_quantity > 0
        )
      })
      .map((item) => ({
        ...item,
        quantity: Math.min(
          item.quantity,
          item.product.stock_quantity
        ),
      }))
  } catch (error) {
    console.error('Could not load cart:', error)
    return []
  }
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  // Save cart whenever items change
  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(items)
      )
    } catch (error) {
      console.error('Could not save cart:', error)
    }
  }, [items])

  const addToCart = useCallback((product: ProductWithCategory) => {
    if (!product.is_available || product.stock_quantity <= 0) {
      return
    }

    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.product.id === product.id
      )

      if (existingItem) {
        if (existingItem.quantity >= product.stock_quantity) {
          return currentItems
        }

        return currentItems.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                product,
                quantity: Math.min(
                  item.quantity + 1,
                  product.stock_quantity
                ),
              }
            : item
        )
      }

      return [...currentItems, { product, quantity: 1 }]
    })
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setItems((currentItems) =>
      currentItems.filter(
        (item) => item.product.id !== productId
      )
    )
  }, [])

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId)
        return
      }

      setItems((currentItems) =>
        currentItems
          .map((item) => {
            if (item.product.id !== productId) return item

            const maximum = item.product.is_available
              ? item.product.stock_quantity
              : 0

            return {
              ...item,
              quantity: Math.min(quantity, maximum),
            }
          })
          .filter((item) => item.quantity > 0)
      )
    },
    [removeFromCart]
  )

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const itemCount = useMemo(
    () => items.reduce(
      (total, item) => total + item.quantity,
      0
    ),
    [items]
  )

  const subtotal = useMemo(
    () => items.reduce(
      (total, item) =>
        total + (item.product.price ?? 0) * item.quantity,
      0
    ),
    [items]
  )

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      itemCount,
      subtotal,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  )

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}