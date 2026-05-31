"use client"

import { useEffect } from "react"

interface DeleteModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export function DeleteModal({ isOpen, onClose, onConfirm }: DeleteModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative bg-card border border-border rounded-2xl p-6 w-[280px] shadow-xl animate-in fade-in zoom-in-95 duration-200">
        <p className="text-center text-foreground text-base mb-6">
          Tem certeza que quer excluir este item?
        </p>
        
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-full border-2 border-foreground text-foreground font-medium hover:bg-foreground/10 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 px-4 rounded-full bg-foreground text-background font-medium hover:bg-foreground/90 transition-colors"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  )
}
