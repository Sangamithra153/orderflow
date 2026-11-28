import { createContext, useContext, useState, useCallback } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([]) // [{ product, quantity }]

  const addToCart = useCallback((product) => {
    setItems(prev => {
      const existing = prev.find(i => i.product.id === product.id)
      if (existing) {
        const newQty = existing.quantity + 1
        if (newQty > product.stockQuantity) return prev
        return prev.map(i =>
          i.product.id === product.id ? { ...i, quantity: newQty } : i
        )
      }
      if (product.stockQuantity < 1) return prev
      return [...prev, { product, quantity: 1 }]
    })
  }, [])

  const updateQuantity = useCallback((productId, delta) => {
    setItems(prev => prev
      .map(i => {
        if (i.product.id !== productId) return i
        const newQty = i.quantity + delta
        if (newQty < 1) return null
        if (newQty > i.product.stockQuantity) return i
        return { ...i, quantity: newQty }
      })
      .filter(Boolean)
    )
  }, [])

  const removeItem = useCallback((productId) => {
    setItems(prev => prev.filter(i => i.product.id !== productId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addToCart, updateQuantity, removeItem, clearCart, total, itemCount }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
