"use client"

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { toast } from "@/hooks/use-toast"
import {
  fetchCartItemsAction,
  addItemAction,
  removeItemAction,
  updateQuantityAction,
  toggleSelectAction,
  selectAllAction,
  clearCartAction,
  fetchWishlistAction,
  addToWishlistAction,
  removeFromWishlistAction,
  validateCouponAction,
} from "@/app/actions/cart"

export interface Product {
  id: number
  product_id?: number
  name: string
  description: string
  price: number
  originalPrice?: number
  image: string
  quantity: number
  selected: boolean
}

export interface WishlistProduct {
  id: number
  product_id?: number
  name: string
  description: string
  price: number
  originalPrice?: number
  image: string
}

interface CartContextType {
  items: Product[]
  wishlist: WishlistProduct[]
  isLoading: boolean
  sessionId: string
  addItem: (product: Omit<Product, "quantity" | "selected">) => void
  removeItem: (id: number) => void
  updateQuantity: (id: number, quantity: number) => void
  toggleSelect: (id: number) => void
  selectAll: () => void
  deselectAll: () => void
  clearCart: () => void
  // Wishlist
  addToWishlist: (product: Omit<Product, "quantity" | "selected">) => void
  removeFromWishlist: (id: number) => void
  moveToCart: (item: WishlistProduct) => void
  isInWishlist: (productId: number) => boolean
  // Coupon
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
  promoCode: string
  setPromoCode: (code: string) => void
  applyPromoCode: () => Promise<boolean>
  removeCoupon: () => void
  promoApplied: boolean
  couponError: string
  // Selection
  selectedCount: number
  allSelected: boolean
  // Checkout
  showCheckout: boolean
  setShowCheckout: (v: boolean) => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const DELIVERY_FEE = 4.90

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Product[]>([])
  const [wishlist, setWishlist] = useState<WishlistProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [sessionId, setSessionId] = useState<string>("")
  const [promoCode, setPromoCode] = useState("")
  const [promoApplied, setPromoApplied] = useState(false)
  const [couponError, setCouponError] = useState("")
  const [discountAmount, setDiscountAmount] = useState(0)
  const [showCheckout, setShowCheckout] = useState(false)

  useEffect(() => {
    let sId = ""
    if (typeof window !== "undefined") {
      sId = localStorage.getItem("cart_session_id") || ""
      if (!sId) {
        sId = typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
        localStorage.setItem("cart_session_id", sId)
      }
      setSessionId(sId)
    }

    if (!sId) { setIsLoading(false); return }

    const fetchAll = async () => {
      try {
        const [fetchedItems, fetchedWishlist] = await Promise.all([
          fetchCartItemsAction(sId),
          fetchWishlistAction(sId),
        ])
        setItems(fetchedItems)
        setWishlist(fetchedWishlist)
      } catch (err) {
        console.error("Error fetching data:", err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAll()
  }, [])

  const selectedItems = items.filter((item) => item.selected)
  const subtotal = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0
  const discount = discountAmount
  const total = subtotal + deliveryFee - discount

  // Revalidate coupon when subtotal changes
  const revalidateCoupon = useCallback(async (newSubtotal: number, code: string) => {
    if (!code || !promoApplied) return
    const result = await validateCouponAction(code, newSubtotal)
    if (!result.success) {
      setPromoApplied(false)
      setDiscountAmount(0)
      setCouponError(result.error || "Cupom removido pois não é mais válido.")
      toast({ title: "Cupom removido", description: result.error, variant: "destructive" })
    } else if (result.coupon) {
      setDiscountAmount(result.coupon.discountAmount)
    }
  }, [promoApplied])

  const addItem = async (product: Omit<Product, "quantity" | "selected">) => {
    if (!sessionId) return
    const response = await addItemAction(sessionId, product)
    if (!response.success) {
      toast({ title: "Erro", description: (response as any).error, variant: "destructive" })
      return
    }
    const r = response as { type: "updated" | "created"; item: Product }
    if (r.type === "updated") {
      setItems((prev) => prev.map((i) => i.id === r.item.id ? r.item : i))
    } else {
      setItems((prev) => [...prev, r.item])
    }
  }

  const removeItem = async (id: number) => {
    await removeItemAction(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const updateQuantity = async (id: number, quantity: number) => {
    if (quantity < 1) { await removeItem(id); return }
    const response = await updateQuantityAction(id, quantity)
    if (!response.success) {
      toast({ title: "Erro", description: (response as any).error, variant: "destructive" })
      return
    }
    const r = response as { item: Product }
    setItems((prev) => prev.map((i) => i.id === id ? r.item : i))
    // Recalculate discount with new subtotal
    const newSelected = items.map((i) => i.id === id ? { ...i, quantity } : i).filter(i => i.selected)
    const newSubtotal = newSelected.reduce((s, i) => s + i.price * i.quantity, 0)
    await revalidateCoupon(newSubtotal, promoCode)
  }

  const toggleSelect = async (id: number) => {
    const item = items.find((i) => i.id === id)
    if (!item) return
    const response = await toggleSelectAction(id, !item.selected)
    if (response.success) setItems((prev) => prev.map((i) => i.id === id ? response.item : i))
  }

  const selectAll = async () => {
    if (!sessionId) return
    await selectAllAction(sessionId, true)
    setItems((prev) => prev.map((i) => ({ ...i, selected: true })))
  }

  const deselectAll = async () => {
    if (!sessionId) return
    await selectAllAction(sessionId, false)
    setItems((prev) => prev.map((i) => ({ ...i, selected: false })))
  }

  const clearCart = async () => {
    if (!sessionId) return
    await clearCartAction(sessionId)
    setItems([])
    setPromoApplied(false)
    setDiscountAmount(0)
    setPromoCode("")
  }

  // ── Wishlist ──
  const addToWishlist = async (product: Omit<Product, "quantity" | "selected">) => {
    if (!sessionId) return
    const response = await addToWishlistAction(sessionId, product)
    if (!response.success) {
      toast({ title: "Erro", description: (response as any).error, variant: "destructive" })
      return
    }
    if ((response as any).alreadyExists) {
      toast({ title: "Já na wishlist", description: `${product.name} já está na sua lista de desejos.` })
      return
    }
    const r = response as { item: WishlistProduct }
    setWishlist((prev) => [...prev, r.item])
    toast({ title: "Adicionado à Wishlist", description: `${product.name} foi salvo para mais tarde.` })
  }

  const removeFromWishlist = async (id: number) => {
    await removeFromWishlistAction(id)
    setWishlist((prev) => prev.filter((i) => i.id !== id))
  }

  const moveToCart = async (item: WishlistProduct) => {
    if (!sessionId) return
    const response = await addItemAction(sessionId, {
      id: item.product_id || item.id,
      name: item.name,
      description: item.description,
      price: item.price,
      originalPrice: item.originalPrice,
      image: item.image,
    })
    if (!response.success) {
      toast({ title: "Erro", description: (response as any).error, variant: "destructive" })
      return
    }
    const r = response as { type: "updated" | "created"; item: Product }
    if (r.type === "updated") {
      setItems((prev) => prev.map((i) => i.id === r.item.id ? r.item : i))
    } else {
      setItems((prev) => [...prev, r.item])
    }
    await removeFromWishlistAction(item.id)
    setWishlist((prev) => prev.filter((i) => i.id !== item.id))
    toast({ title: "Movido para o carrinho", description: `${item.name} foi adicionado ao carrinho.` })
  }

  const isInWishlist = (productId: number) =>
    wishlist.some((i) => i.product_id === productId || i.id === productId)

  // ── Coupon ──
  const applyPromoCode = async (): Promise<boolean> => {
    setCouponError("")
    if (!promoCode.trim()) {
      setCouponError("Digite um código de cupom.")
      return false
    }
    const result = await validateCouponAction(promoCode.trim(), subtotal)
    if (!result.success) {
      setCouponError(result.error || "Cupom inválido.")
      setPromoApplied(false)
      setDiscountAmount(0)
      return false
    }
    setPromoApplied(true)
    setDiscountAmount(result.coupon!.discountAmount)
    setCouponError("")
    return true
  }

  const removeCoupon = () => {
    setPromoApplied(false)
    setDiscountAmount(0)
    setPromoCode("")
    setCouponError("")
  }

  const selectedCount = selectedItems.length
  const allSelected = items.length > 0 && items.every((i) => i.selected)

  return (
    <CartContext.Provider
      value={{
        items, wishlist, isLoading, sessionId,
        addItem, removeItem, updateQuantity, toggleSelect, selectAll, deselectAll, clearCart,
        addToWishlist, removeFromWishlist, moveToCart, isInWishlist,
        subtotal, deliveryFee, discount, total,
        promoCode, setPromoCode, applyPromoCode, removeCoupon, promoApplied, couponError,
        selectedCount, allSelected,
        showCheckout, setShowCheckout,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart must be used within a CartProvider")
  return context
}
