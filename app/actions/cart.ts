"use server"

import { prisma } from "@/lib/prisma"

export interface CartActionProduct {
  id: number
  name: string
  description?: string
  price: number
  originalPrice?: number
  image: string
}

// Fetch all cart items for a sessionId
export async function fetchCartItemsAction(sessionId: string) {
  try {
    const items = await prisma.cartItem.findMany({
      where: { sessionId },
      orderBy: { createdAt: "asc" },
    })

    return items.map((item) => ({
      id: item.id,
      product_id: item.productId || undefined,
      name: item.name,
      description: item.description || "",
      price: Number(item.price),
      originalPrice: item.originalPrice ? Number(item.originalPrice) : undefined,
      image: item.image,
      quantity: item.quantity,
      selected: item.selected,
    }))
  } catch (err) {
    console.error("Error fetching cart items:", err)
    throw new Error("Failed to fetch cart items")
  }
}

// Add item to cart
export async function addItemAction(sessionId: string, product: CartActionProduct) {
  try {
    const dbProduct = await prisma.products.findUnique({
      where: { id: BigInt(product.id) },
    })

    if (!dbProduct) {
      return { success: false, error: "Produto não encontrado no catálogo." }
    }

    const existing = await prisma.cartItem.findFirst({
      where: {
        sessionId,
        OR: [
          { productId: product.id },
          { name: product.name },
        ],
      },
    })

    if (existing) {
      const newQuantity = existing.quantity + 1

      if (newQuantity > 99) {
        return { success: false, error: "Limite máximo de 99 unidades por item." }
      }

      if (newQuantity > dbProduct.quantity) {
        return {
          success: false,
          error: `Limite de estoque atingido. Apenas ${dbProduct.quantity} unidades disponíveis.`,
        }
      }

      const updated = await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: newQuantity },
      })

      return {
        success: true,
        type: "updated",
        item: {
          id: updated.id,
          product_id: updated.productId || undefined,
          name: updated.name,
          description: updated.description || "",
          price: Number(updated.price),
          originalPrice: updated.originalPrice ? Number(updated.originalPrice) : undefined,
          image: updated.image,
          quantity: updated.quantity,
          selected: updated.selected,
        },
      }
    } else {
      if (dbProduct.quantity < 1) {
        return { success: false, error: "Produto sem estoque disponível no momento." }
      }

      const created = await prisma.cartItem.create({
        data: {
          sessionId,
          productId: product.id,
          name: product.name,
          description: product.description || "",
          price: product.price,
          originalPrice: product.originalPrice || null,
          image: product.image,
          quantity: 1,
          selected: true,
        },
      })

      return {
        success: true,
        type: "created",
        item: {
          id: created.id,
          product_id: created.productId || undefined,
          name: created.name,
          description: created.description || "",
          price: Number(created.price),
          originalPrice: created.originalPrice ? Number(created.originalPrice) : undefined,
          image: created.image,
          quantity: created.quantity,
          selected: created.selected,
        },
      }
    }
  } catch (err) {
    console.error("Error adding cart item:", err)
    return { success: false, error: "Falha ao adicionar item ao carrinho." }
  }
}

// Remove item from cart
export async function removeItemAction(id: number) {
  try {
    await prisma.cartItem.delete({ where: { id } })
    return { success: true }
  } catch (err) {
    console.error("Error removing cart item:", err)
    throw new Error("Failed to remove cart item")
  }
}

// Update quantity of an item
export async function updateQuantityAction(id: number, quantity: number) {
  try {
    const cartItem = await prisma.cartItem.findUnique({ where: { id } })

    if (!cartItem) {
      return { success: false, error: "Item do carrinho não encontrado." }
    }

    if (quantity > 99) {
      return { success: false, error: "Limite máximo de 99 unidades por item." }
    }

    if (cartItem.productId) {
      const dbProduct = await prisma.products.findUnique({
        where: { id: BigInt(cartItem.productId) },
      })

      if (dbProduct && quantity > dbProduct.quantity) {
        return {
          success: false,
          error: `Limite de estoque atingido. Apenas ${dbProduct.quantity} unidades disponíveis.`,
        }
      }
    }

    const updated = await prisma.cartItem.update({
      where: { id },
      data: { quantity },
    })

    return {
      success: true,
      item: {
        id: updated.id,
        product_id: updated.productId || undefined,
        name: updated.name,
        description: updated.description || "",
        price: Number(updated.price),
        originalPrice: updated.originalPrice ? Number(updated.originalPrice) : undefined,
        image: updated.image,
        quantity: updated.quantity,
        selected: updated.selected,
      },
    }
  } catch (err) {
    console.error("Error updating cart item quantity:", err)
    return { success: false, error: "Falha ao atualizar quantidade no carrinho." }
  }
}

// Toggle select state of an item
export async function toggleSelectAction(id: number, selected: boolean) {
  try {
    const updated = await prisma.cartItem.update({
      where: { id },
      data: { selected },
    })

    return {
      success: true,
      item: {
        id: updated.id,
        product_id: updated.productId || undefined,
        name: updated.name,
        description: updated.description || "",
        price: Number(updated.price),
        originalPrice: updated.originalPrice ? Number(updated.originalPrice) : undefined,
        image: updated.image,
        quantity: updated.quantity,
        selected: updated.selected,
      },
    }
  } catch (err) {
    console.error("Error toggling select state:", err)
    throw new Error("Failed to toggle select state")
  }
}

// Select or deselect all items for a session
export async function selectAllAction(sessionId: string, selected: boolean) {
  try {
    await prisma.cartItem.updateMany({
      where: { sessionId },
      data: { selected },
    })
    return { success: true }
  } catch (err) {
    console.error("Error selecting/deselecting all items:", err)
    throw new Error("Failed to update selection")
  }
}

// Clear all items for a session
export async function clearCartAction(sessionId: string) {
  try {
    await prisma.cartItem.deleteMany({ where: { sessionId } })
    return { success: true }
  } catch (err) {
    console.error("Error clearing cart:", err)
    throw new Error("Failed to clear cart")
  }
}

// Fetch all catalog products
export async function fetchProductsAction() {
  try {
    const dbProducts = await prisma.products.findMany({
      orderBy: { id: "asc" },
    })

    return dbProducts.map((p) => ({
      id: Number(p.id),
      name: p.name,
      price: Number(p.price),
      image: p.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
      description: p.description || "",
      category: p.category || "",
      quantity: p.quantity,
    }))
  } catch (err) {
    console.error("Error fetching catalog products:", err)
    throw new Error("Failed to fetch products")
  }
}

// ─── WISHLIST ────────────────────────────────────────────────────────────────

export async function fetchWishlistAction(sessionId: string) {
  try {
    const items = await prisma.wishlistItem.findMany({
      where: { sessionId },
      orderBy: { createdAt: "asc" },
    })
    return items.map((item) => ({
      id: item.id,
      product_id: item.productId || undefined,
      name: item.name,
      description: item.description || "",
      price: Number(item.price),
      originalPrice: item.originalPrice ? Number(item.originalPrice) : undefined,
      image: item.image,
    }))
  } catch (err) {
    console.error("Error fetching wishlist:", err)
    throw new Error("Failed to fetch wishlist")
  }
}

export async function addToWishlistAction(
  sessionId: string,
  product: CartActionProduct
) {
  try {
    const existing = await prisma.wishlistItem.findFirst({
      where: { sessionId, productId: product.id },
    })

    if (existing) {
      return { success: true, alreadyExists: true }
    }

    const created = await prisma.wishlistItem.create({
      data: {
        sessionId,
        productId: product.id,
        name: product.name,
        description: product.description || "",
        price: product.price,
        originalPrice: product.originalPrice || null,
        image: product.image,
      },
    })

    return {
      success: true,
      alreadyExists: false,
      item: {
        id: created.id,
        product_id: created.productId || undefined,
        name: created.name,
        description: created.description || "",
        price: Number(created.price),
        originalPrice: created.originalPrice ? Number(created.originalPrice) : undefined,
        image: created.image,
      },
    }
  } catch (err) {
    console.error("Error adding to wishlist:", err)
    return { success: false, error: "Falha ao adicionar à wishlist." }
  }
}

export async function removeFromWishlistAction(id: number) {
  try {
    await prisma.wishlistItem.delete({ where: { id } })
    return { success: true }
  } catch (err) {
    console.error("Error removing from wishlist:", err)
    throw new Error("Failed to remove from wishlist")
  }
}

// ─── COUPON ──────────────────────────────────────────────────────────────────

export async function validateCouponAction(code: string, subtotal: number) {
  try {
    const coupon = await prisma.coupon.findFirst({
      where: {
        code: { equals: code, mode: "insensitive" },
        active: true,
      },
    })

    if (!coupon) {
      return { success: false, error: "Cupom inválido ou não encontrado." }
    }

    if (coupon.expiresAt && new Date() > coupon.expiresAt) {
      return { success: false, error: "Este cupom está expirado." }
    }

    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      return { success: false, error: "Este cupom atingiu o limite de uso." }
    }

    const minOrder = coupon.minOrderValue ? Number(coupon.minOrderValue) : 0
    if (subtotal < minOrder) {
      return {
        success: false,
        error: `Valor mínimo para este cupom é $${minOrder.toFixed(2)}.`,
      }
    }

    const discountValue = Number(coupon.discountValue)
    let discountAmount = 0

    if (coupon.discountType === "percent") {
      discountAmount = subtotal * (discountValue / 100)
    } else {
      discountAmount = Math.min(discountValue, subtotal)
    }

    return {
      success: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue,
        discountAmount,
      },
    }
  } catch (err) {
    console.error("Error validating coupon:", err)
    return { success: false, error: "Erro ao validar cupom." }
  }
}

// ─── CHECKOUT / ORDERS ───────────────────────────────────────────────────────

export interface CheckoutData {
  sessionId: string
  fullName: string
  email: string
  phone?: string
  address: string
  city: string
  state: string
  zipCode: string
  paymentMethod: string
  couponCode?: string
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
  items: {
    productId?: number
    name: string
    price: number
    quantity: number
    image: string
  }[]
}

export async function createOrderAction(data: CheckoutData) {
  try {
    if (data.items.length === 0) {
      return { success: false, error: "Carrinho vazio." }
    }

    const order = await prisma.order.create({
      data: {
        sessionId: data.sessionId,
        status: "confirmed",
        subtotal: data.subtotal,
        deliveryFee: data.deliveryFee,
        discount: data.discount,
        total: data.total,
        couponCode: data.couponCode || null,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone || null,
        address: data.address,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        paymentMethod: data.paymentMethod,
        items: {
          create: data.items.map((item) => ({
            productId: item.productId || null,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
        },
      },
    })

    // Increment coupon usage
    if (data.couponCode) {
      await prisma.coupon.updateMany({
        where: { code: data.couponCode },
        data: { usedCount: { increment: 1 } },
      })
    }

    // Clear cart after order
    await prisma.cartItem.deleteMany({ where: { sessionId: data.sessionId } })

    return { success: true, orderId: order.id }
  } catch (err) {
    console.error("Error creating order:", err)
    return { success: false, error: "Falha ao finalizar pedido." }
  }
}
