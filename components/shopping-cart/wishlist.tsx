"use client"

import { Heart, ShoppingCart, Trash2 } from "lucide-react"
import { useCart } from "./cart-context"

export function WishlistSection() {
  const { wishlist, removeFromWishlist, moveToCart } = useCart()

  if (wishlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-3">
          <Heart className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground text-sm">Sua wishlist está vazia.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="space-y-1">
        {wishlist.map((item) => (
          <div key={item.id} className="flex items-center gap-4 py-4 border-b border-border/50">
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

            <button
              onClick={() => moveToCart(item)}
              className="w-8 h-8 rounded-full hover:bg-primary/20 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
              title="Mover para o carrinho"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>

            <button
              onClick={() => removeFromWishlist(item.id)}
              className="w-8 h-8 rounded-full hover:bg-destructive/20 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
              title="Remover da wishlist"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
