"use client"

import { ChevronLeft, LayoutGrid } from "lucide-react"
import { CartProvider } from "./cart-context"
import { CartList } from "./cart-list"
import { CartSummary } from "./cart-summary"
import { ProductList } from "./product-list"
import { CheckoutModal } from "./checkout-modal"

export function ShoppingCartApp() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <button className="w-10 h-10 rounded-full bg-secondary hover:bg-secondary/80 flex items-center justify-center text-foreground transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-semibold text-foreground">My Cart</h1>
              <button className="w-10 h-10 rounded-full bg-secondary hover:bg-secondary/80 flex items-center justify-center text-foreground transition-colors">
                <LayoutGrid className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8 space-y-12">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 min-w-0">
              <CartList />
            </div>
            <div className="w-full lg:w-[380px] flex-shrink-0">
              <CartSummary />
            </div>
          </div>

          <div className="border-t border-border pt-12">
            <ProductList />
          </div>
        </main>

        <CheckoutModal />
      </div>
    </CartProvider>
  )
}
