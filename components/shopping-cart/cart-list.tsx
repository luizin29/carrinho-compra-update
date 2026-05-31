"use client"

import { useState } from "react"
import { useCart } from "./cart-context"
import { CartItem } from "./cart-item"
import { WishlistSection } from "./wishlist"
import { ShoppingBag, Heart } from "lucide-react"

export function CartList() {
  const { items, allSelected, selectAll, deselectAll, selectedCount, isLoading, wishlist } = useCart()
  const [activeTab, setActiveTab] = useState<"cart" | "wishlist">("cart")

  const handleToggleAll = () => {
    if (allSelected) deselectAll()
    else selectAll()
  }

  if (isLoading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-2 pb-3 border-b border-border animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded bg-muted" />
            <div className="h-4 bg-muted rounded w-20" />
          </div>
          <div className="h-4 bg-muted rounded w-32" />
        </div>
        <div className="space-y-1">
          {[1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse flex items-center gap-4 py-4 border-b border-border/50">
              <div className="w-5 h-5 rounded bg-muted flex-shrink-0" />
              <div className="w-14 h-14 rounded-lg bg-muted flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-1/2" />
                <div className="h-3 bg-muted rounded w-1/3" />
                <div className="h-4 bg-muted rounded w-1/4" />
              </div>
              <div className="w-20 h-7 rounded-full bg-muted flex-shrink-0" />
              <div className="w-8 h-8 rounded-full bg-muted flex-shrink-0" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b border-border">
        <button
          onClick={() => setActiveTab("cart")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
            activeTab === "cart"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Carrinho
          {items.length > 0 && (
            <span className="bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {items.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("wishlist")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
            activeTab === "wishlist"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Heart className="w-4 h-4" />
          Wishlist
          {wishlist.length > 0 && (
            <span className="bg-secondary text-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {wishlist.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === "cart" ? (
        <>
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mb-4">
                <ShoppingBag className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">Your cart is empty</h3>
              <p className="text-muted-foreground text-sm">Add items to get started</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-2 pb-3 border-b border-border">
                <button onClick={handleToggleAll} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    allSelected ? "bg-primary border-primary" : "border-muted-foreground/50 hover:border-primary"
                  }`}>
                    {allSelected && (
                      <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-foreground">Select all</span>
                </button>
                <span className="text-sm text-muted-foreground">Total Item: ({selectedCount} items)</span>
              </div>
              <div>
                {items.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <WishlistSection />
      )}
    </div>
  )
}
