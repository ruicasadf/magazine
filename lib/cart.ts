'use client'

import { Product, CartItem } from '@/types'

const CART_KEY = 'dekaspri_cart'

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return []
  const cart = localStorage.getItem(CART_KEY)
  return cart ? JSON.parse(cart) : []
}

export function addToCart(product: Product, quantity: number = 1) {
  const cart = getCart()
  const existingItem = cart.find(item => item.product.id === product.id)
  
  if (existingItem) {
    existingItem.quantity += quantity
  } else {
    cart.push({ product, quantity })
  }
  
  localStorage.setItem(CART_KEY, JSON.stringify(cart))
}

export function removeFromCart(productId: number) {
  const cart = getCart()
  const filtered = cart.filter(item => item.product.id !== productId)
  localStorage.setItem(CART_KEY, JSON.stringify(filtered))
}

export function updateCartItemQuantity(productId: number, quantity: number) {
  const cart = getCart()
  const item = cart.find(item => item.product.id === productId)
  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId)
    } else {
      item.quantity = quantity
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    }
  }
}

export function clearCart() {
  localStorage.removeItem(CART_KEY)
}

export function getCartItemCount(): number {
  const cart = getCart()
  return cart.reduce((sum, item) => sum + item.quantity, 0)
}

export function getCartTotal(): number {
  const cart = getCart()
  return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
}


















