'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { EmpresaId } from '@/lib/piezas'

type Props = {
  empresa: EmpresaId
  titulo: string
  idTitulo: string
  onCerrar: () => void
  children: ReactNode
  pie?: ReactNode
}

const ENFOCABLES = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Modal en escritorio, pantalla completa en celular. Cierra con Escape y mantiene el foco adentro. */
export function Modal({ empresa, titulo, idTitulo, onCerrar, children, pie }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const cerrar = useRef(onCerrar)
  cerrar.current = onCerrar

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        cerrar.current()
        return
      }
      if (e.key !== 'Tab' || !panel.current) return
      const nodos = [...panel.current.querySelectorAll<HTMLElement>(ENFOCABLES)].filter((n) => n.offsetParent !== null)
      if (nodos.length === 0) return
      const primero = nodos[0]
      const ultimo = nodos[nodos.length - 1]
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primero.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previo?.focus()
    }
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-noche/55 backdrop-blur-[2px] md:items-center md:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCerrar()
      }}
    >
      <div
        ref={panel}
        data-emp={empresa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        className="flex h-dvh w-full flex-col bg-ui-fondo font-sans text-ui-texto shadow-2xl md:h-auto md:max-h-[92dvh] md:max-w-[760px] md:rounded-[20px]"
      >
        <header className="flex items-start justify-between gap-4 px-5 pb-4 pt-6 md:px-6">
          <div className="flex min-w-0 flex-col">
            <div className="acento" aria-hidden />
            <h2 id={idTitulo} className="text-balance font-titulo text-[22px] font-bold leading-tight">
              {titulo}
            </h2>
          </div>
          <button
            type="button"
            data-autofocus
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ui-suave text-ui-texto transition-all duration-200 hover:bg-ui-linea"
          >
            <X aria-hidden className="size-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-6 md:px-6">{children}</div>
        {pie && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-ui-linea px-5 py-4 md:px-6">
            {pie}
          </footer>
        )}
      </div>
    </div>
  )
}
