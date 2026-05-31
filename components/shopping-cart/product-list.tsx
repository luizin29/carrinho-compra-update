"use client"

import { useEffect, useState } from "react"
import { ProductCard } from "./product-card"
import { fetchProductsAction } from "@/app/actions/cart"

interface DbProduct {
  id: number
  name: string
  price: number
  image: string
  description?: string
  category?: string
}

export function ProductList() {
  const [products, setProducts] = useState<DbProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await fetchProductsAction()
        setProducts(data)
      } catch (err) {
        console.error("Failed to load products from database:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadProducts()
  }, [])

  if (isLoading) {
    return (
      <div>
        <h2 className="mb-6 text-xl font-semibold text-foreground">
          Produtos Disponíveis
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="animate-pulse border border-border bg-card rounded-lg overflow-hidden">
              <div className="aspect-square bg-muted w-full" />
              <div className="p-4 space-y-3">
                <div className="h-5 bg-muted rounded w-3/4" />
                <div className="h-6 bg-muted rounded w-1/4" />
                <div className="h-10 bg-muted rounded w-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div>
        <h2 className="mb-6 text-xl font-semibold text-foreground">
          Produtos Disponíveis
        </h2>
        <p className="text-muted-foreground text-sm">Nenhum produto disponível no momento.</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-foreground">
        Produtos Disponíveis
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} {...product} />
        ))}
      </div>
    </div>
  )
}
