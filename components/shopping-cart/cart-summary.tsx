"use client"

import { useCart } from "./cart-context"
import { Check, X, Tag } from "lucide-react"

export function CartSummary() {
  const {
    subtotal, deliveryFee, discount, total,
    promoCode, setPromoCode, promoApplied, applyPromoCode, removeCoupon, couponError,
    items, setShowCheckout,
  } = useCart()

  const handleApplyPromo = async () => {
    await applyPromoCode()
  }

  const hasSelectedItems = items.some((i) => i.selected)

  return (
    <div className="bg-card rounded-xl p-6 h-fit lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold text-foreground mb-6">Order Summary</h2>

      <div className="space-y-3 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal:</span>
          <span className="text-foreground font-medium">${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Delivery Fee:</span>
          <span className="text-foreground font-medium">${deliveryFee.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-primary">Discount:</span>
            <span className="text-primary font-medium">-${discount.toFixed(2)}</span>
          </div>
        )}
      </div>

      <div className="border-t border-border pt-4 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Total:</span>
          <span className="text-2xl font-bold text-foreground">${total.toFixed(2)}</span>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <button className="flex-1 py-3 px-4 rounded-full border border-muted-foreground/30 text-foreground font-medium hover:bg-secondary transition-colors">
          Keep Shopping
        </button>
        <button
          onClick={() => setShowCheckout(true)}
          disabled={!hasSelectedItems}
          className="flex-1 py-3 px-4 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Checkout
        </button>
      </div>

      {/* Coupon section */}
      {promoApplied ? (
        <div className="flex items-center justify-between gap-3 bg-primary/10 border border-primary/30 rounded-lg px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground">{promoCode}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-primary">Promo code applied</span>
            <Check className="w-4 h-4 text-primary" />
            <button
              onClick={removeCoupon}
              className="w-5 h-5 rounded-full hover:bg-destructive/20 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
              title="Remover cupom"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
              placeholder="Enter promo code"
              className="flex-1 bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              onClick={handleApplyPromo}
              className="px-4 py-2.5 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground text-sm font-medium transition-colors whitespace-nowrap"
            >
              Aplicar
            </button>
          </div>
          {couponError && (
            <p className="text-xs text-destructive">{couponError}</p>
          )}
        </div>
      )}
    </div>
  )
}
