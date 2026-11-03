'use client'

import { cn } from '@/lib/utils'
import type { Rol } from '@/lib/calendario'

const ROLES: { id: Rol; label: string }[] = [
  { id: 'editor', label: 'Editor' },
  { id: 'lector', label: 'Lector' },
]

export function SelectorRol({ rol, onCambiar }: { rol: Rol; onCambiar: (r: Rol) => void }) {
  return (
    <div className="bg-noche text-blanco">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-[var(--margen)] py-1.5">
        <p className="text-xs text-blanco/70">Modo de prueba · sin login</p>
        <div className="flex items-center gap-2">
          <span id="ver-como" className="text-xs text-blanco/70">
            Ver como:
          </span>
          <div role="radiogroup" aria-labelledby="ver-como" className="flex rounded-full bg-blanco/10 p-0.5">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={rol === r.id}
                onClick={() => onCambiar(r.id)}
                className={cn(
                  'h-6 rounded-full px-3 text-xs transition-all duration-200',
                  rol === r.id ? 'bg-blanco font-semibold text-noche' : 'text-blanco/80 hover:text-blanco',
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
