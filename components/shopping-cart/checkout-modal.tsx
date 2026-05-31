"use client"

import { useState, useEffect } from "react"
import { X, CreditCard, Smartphone, FileText, CheckCircle } from "lucide-react"
import { useCart } from "./cart-context"
import { createOrderAction } from "@/app/actions/cart"

export function CheckoutModal() {
  const { showCheckout, setShowCheckout, items, subtotal, deliveryFee, discount, total, promoCode, promoApplied, sessionId, clearCart } = useCart()

  const [step, setStep] = useState<"form" | "success">("form")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderId, setOrderId] = useState<number | null>(null)
  const [error, setError] = useState("")

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    paymentMethod: "credit_card",
  })

  useEffect(() => {
    if (showCheckout) {
      document.body.style.overflow = "hidden"
      setStep("form")
      setError("")
    } else {
      document.body.style.overflow = "unset"
    }
    return () => { document.body.style.overflow = "unset" }
  }, [showCheckout])

  if (!showCheckout) return null

  const selectedItems = items.filter((i) => i.selected)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async () => {
    const { fullName, email, address, city, state, zipCode, paymentMethod } = form
    if (!fullName || !email || !address || !city || !state || !zipCode) {
      setError("Preencha todos os campos obrigatórios.")
      return
    }
    if (!email.includes("@")) {
      setError("E-mail inválido.")
      return
    }

    setIsSubmitting(true)
    setError("")

    const result = await createOrderAction({
      sessionId,
      fullName,
      email,
      phone: form.phone,
      address,
      city,
      state,
      zipCode,
      paymentMethod,
      couponCode: promoApplied ? promoCode : undefined,
      subtotal,
      deliveryFee,
      discount,
      total,
      items: selectedItems.map((i) => ({
        productId: i.product_id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
      })),
    })

    setIsSubmitting(false)

    if (!result.success) {
      setError(result.error || "Erro ao finalizar pedido.")
      return
    }

    setOrderId(result.orderId!)
    setStep("success")
    clearCart()
  }

  const paymentOptions = [
    { value: "credit_card", label: "Cartão de Crédito", icon: CreditCard },
    { value: "pix", label: "PIX", icon: Smartphone },
    { value: "boleto", label: "Boleto", icon: FileText },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCheckout(false)} />

      <div className="relative bg-card border border-border rounded-2xl w-full max-w-lg mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">
            {step === "success" ? "Pedido Confirmado!" : "Finalizar Compra"}
          </h2>
          <button
            onClick={() => setShowCheckout(false)}
            className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === "success" ? (
          <div className="p-6 flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-primary" />
            </div>
            <div>
              <p className="text-foreground font-semibold text-lg mb-1">Pedido #{orderId} realizado!</p>
              <p className="text-muted-foreground text-sm">
                Obrigado pela sua compra. Você receberá um e-mail de confirmação em breve.
              </p>
            </div>
            <div className="bg-secondary rounded-lg p-4 w-full text-left text-sm space-y-1">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Frete</span><span>${deliveryFee.toFixed(2)}</span></div>
              {discount > 0 && <div className="flex justify-between text-primary"><span>Desconto</span><span>-${discount.toFixed(2)}</span></div>}
              <div className="flex justify-between font-semibold border-t border-border pt-1 mt-1">
                <span>Total</span><span>${total.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={() => setShowCheckout(false)}
              className="w-full py-3 px-4 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              Continuar comprando
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Order summary */}
            <div className="bg-secondary rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium text-foreground mb-2">Resumo do pedido ({selectedItems.length} {selectedItems.length === 1 ? "item" : "itens"})</p>
              {selectedItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md overflow-hidden bg-muted flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                  </div>
                  <span className="text-xs font-medium text-foreground">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-border pt-2 mt-1 space-y-1 text-sm">
                <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-muted-foreground"><span>Frete</span><span>${deliveryFee.toFixed(2)}</span></div>
                {discount > 0 && <div className="flex justify-between text-primary"><span>Desconto</span><span>-${discount.toFixed(2)}</span></div>}
                <div className="flex justify-between font-bold text-foreground"><span>Total</span><span>${total.toFixed(2)}</span></div>
              </div>
            </div>

            {/* Delivery form */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">Endereço de entrega</p>

              <input
                type="text" name="fullName" placeholder="Nome completo *"
                value={form.fullName} onChange={handleChange}
                className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email" name="email" placeholder="E-mail *"
                  value={form.email} onChange={handleChange}
                  className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  type="text" name="phone" placeholder="Telefone"
                  value={form.phone} onChange={handleChange}
                  className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <input
                type="text" name="address" placeholder="Endereço *"
                value={form.address} onChange={handleChange}
                className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text" name="city" placeholder="Cidade *"
                  value={form.city} onChange={handleChange}
                  className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  type="text" name="state" placeholder="Estado *"
                  value={form.state} onChange={handleChange}
                  className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  type="text" name="zipCode" placeholder="CEP *"
                  value={form.zipCode} onChange={handleChange}
                  className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            {/* Payment method */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">Forma de pagamento</p>
              <div className="grid grid-cols-3 gap-3">
                {paymentOptions.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => setForm((prev) => ({ ...prev, paymentMethod: value }))}
                    className={`flex flex-col items-center gap-2 py-3 px-2 rounded-lg border-2 transition-colors text-xs font-medium ${
                      form.paymentMethod === value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-2">{error}</p>
            )}

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Processando..." : `Confirmar pedido · $${total.toFixed(2)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
