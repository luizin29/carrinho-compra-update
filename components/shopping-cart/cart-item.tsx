"use client"

import { useState } from "react"
import { Minus, Plus, Trash2, Heart } from "lucide-react"
import { useCart, type Product } from "./cart-context"
import { DeleteModal } from "./delete-modal"

interface CartItemProps {
  item: Product
}

export function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem, toggleSelect, addToWishlist, isInWishlist } = useCart()
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const confirmDelete = () => {
    removeItem(item.id)
    setShowDeleteModal(false)
  }

  const inWishlist = item.product_id ? isInWishlist(item.product_id) : false

  const handleWishlist = () => {
    addToWishlist({
      id: item.product_id || item.id,
      name: item.name,
      description: item.description,
      price: item.price,
      originalPrice: item.originalPrice,
      image: item.image,
    })
  }

  return (
    <>
      <div className="flex items-center gap-4 py-4 border-b border-border/50">
        <button
          onClick={() => toggleSelect(item.id)}
          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors flex-shrink-0 ${
            item.selected
              ? "bg-primary border-primary"
              : "border-muted-foreground/50 hover:border-primary"
          }`}
        >
          {item.selected && (
            <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        <div className="w-14 h-14 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-foreground text-sm truncate">{item.name}</h3>
          {item.description && (
            <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
          )}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-semibold text-primary">${item.price.toFixed(2)}</span>
            {item.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">${item.originalPrice.toFixed(2)}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => updateQuantity(item.id, item.quantity - 1)}
            className="w-7 h-7 rounded-full bg-secondary hover:bg-secondary/80 flex items-center justify-center text-foreground transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-8 text-center text-sm font-medium text-foreground">{item.quantity}</span>
          <button
            onClick={() => updateQuantity(item.id, item.quantity + 1)}
            disabled={item.quantity >= 99}
            className="w-7 h-7 rounded-full bg-secondary hover:bg-secondary/80 flex items-center justify-center text-foreground transition-colors disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={handleWishlist}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors flex-shrink-0 ${
            inWishlist
              ? "text-red-500 hover:bg-red-500/10"
              : "text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
          }`}
          title={inWishlist ? "Já na wishlist" : "Salvar para mais tarde"}
        >
          <Heart className="w-4 h-4" fill={inWishlist ? "currentColor" : "none"} />
        </button>

        <button
          onClick={() => setShowDeleteModal(true)}
          className="w-8 h-8 rounded-full hover:bg-destructive/20 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
      />
    </>
  )
}
