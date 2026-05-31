"use client"

import { Plus, Check, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "./cart-context"

interface ProductCardProps {
  id: number
  name: string
  price: number
  image: string
  description?: string
  quantity?: number
}

export function ProductCard({ id, name, price, image, description, quantity }: ProductCardProps) {
  const { addItem, items, addToWishlist, isInWishlist } = useCart()

  const cartItem = items.find((item) => item.product_id === id || item.id === id)
  const isInCart = !!cartItem
  const isOutOfStock = quantity !== undefined && quantity <= 0
  const inWishlist = isInWishlist(id)

  // Low stock warning: 5 or fewer
  const isLowStock = quantity !== undefined && quantity > 0 && quantity <= 5

  const formatPrice = (p: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(p)

  return (
    <div className="group overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
      <div className="aspect-square overflow-hidden bg-muted relative">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-destructive text-destructive-foreground text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wider">
              Sem estoque
            </span>
          </div>
        )}
        {isLowStock && (
          <div className="absolute top-2 left-2">
            <span className="bg-yellow-500/90 text-yellow-950 text-xs font-semibold px-2 py-1 rounded-full">
              Últimas {quantity}!
            </span>
          </div>
        )}
        <button
          onClick={() =>
            addToWishlist({ id, name, description: description || "", price, image })
          }
          className={`absolute top-2 right-2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center transition-colors ${
            inWishlist ? "text-red-500" : "text-muted-foreground hover:text-red-500"
          }`}
          title={inWishlist ? "Já na wishlist" : "Salvar para mais tarde"}
        >
          <Heart className="w-4 h-4" fill={inWishlist ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="p-4">
        <h3 className="font-medium text-foreground">{name}</h3>
        <div className="flex items-center justify-between mt-1">
          <p className="text-lg font-semibold text-foreground">{formatPrice(price)}</p>
          {quantity !== undefined && !isOutOfStock && !isLowStock && (
            <span className="text-xs text-muted-foreground bg-secondary px-2.5 py-0.5 rounded-full">
              Estoque: {quantity}
            </span>
          )}
        </div>
        <Button
          className="mt-3 w-full gap-2"
          variant={isOutOfStock ? "outline" : isInCart ? "secondary" : "default"}
          onClick={() => !isOutOfStock && addItem({ id, name, price, image, description: description || "" })}
          disabled={isOutOfStock}
        >
          {isOutOfStock ? (
            "Indisponível"
          ) : isInCart ? (
            <>
              <Check className="h-4 w-4" />
              No carrinho ({cartItem?.quantity})
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Adicionar
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
