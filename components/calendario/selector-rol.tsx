'use client'

import { LogOut } from 'lucide-react'
import { EQUIPO_GRUPO, type Usuario } from '@/lib/equipo'

const ROL_LABEL = { editor: 'Editor', lector: 'Solo lectura' } as const

function Rol({ u }: { u: Usuario }) {
  return (
    <span className="rounded-full bg-blanco/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-blanco">
      {ROL_LABEL[u.rol]}
    </span>
  )
}

/** Barra de quién está usando la app. En el modo de prueba (preview sin login) se elige la persona. */
export function BarraUsuario({
  usuario,
  modoPrueba,
  onCambiarPersona,
}: {
  usuario: Usuario
  modoPrueba: boolean
  onCambiarPersona: (email: string) => void
}) {
  return (
    <div className="bg-noche text-blanco">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-[var(--margen)] py-1.5">
        {modoPrueba ? (
          <>
  <p className="hidden text-xs text-blanco/70 sm:block">Modo de prueba · sin login</p>
  <div className="flex min-w-0 items-center gap-2">
              <label htmlFor="ver-como" className="text-xs text-blanco/70">
                Ver como
              </label>
              <select
                id="ver-como"
                value={usuario.email}
                onChange={(e) => onCambiarPersona(e.target.value)}
                className="h-6 min-w-0 max-w-full cursor-pointer truncate rounded-full bg-blanco/10 px-2.5 text-xs font-semibold text-blanco transition-colors hover:bg-blanco/20 focus-visible:outline-2 focus-visible:outline-blanco"
              >
                {EQUIPO_GRUPO.map((p) => (
                  <option key={p.email} value={p.email} className="text-noche">
                    {p.nombre} {p.apellido} · {p.editor ? 'Editor' : 'Solo lectura'}
                  </option>
                ))}
              </select>
              <Rol u={usuario} />
            </div>
          </>
        ) : (
          <>
            <p className="text-xs text-blanco/70">
              Hola, <span className="font-semibold text-blanco">{usuario.nombre}</span>
            </p>
            <div className="flex items-center gap-3">
              <Rol u={usuario} />
              <form action="/auth/salir" method="post">
                <button
                  type="submit"
                  className="flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-blanco/80 transition-colors hover:bg-blanco/10 hover:text-blanco focus-visible:outline-2 focus-visible:outline-blanco"
                >
                  <LogOut aria-hidden className="size-3.5" />
                  Salir
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
