'use client'

import { useActionState } from 'react'
import { ingresarConClave, type EstadoIngreso } from '@/app/actions/ingresar'
import { EQUIPO_GRUPO } from '@/lib/equipo'

const campo =
  'h-11 w-full rounded-lg border border-ui-linea bg-ui-panel px-3 text-sm text-ui-texto outline-none transition-colors focus-visible:border-ui-marca focus-visible:ring-2 focus-visible:ring-ui-marca/30'

export function LoginClave({ next }: { next?: string }) {
  const [estado, accion, enviando] = useActionState<EstadoIngreso, FormData>(ingresarConClave, {})

  return (
    <form action={accion} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next ?? ''} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-email" className="text-sm font-medium">
          Quién sos
        </label>
        <select id="login-email" name="email" required defaultValue="" className={campo}>
          <option value="" disabled>
            Elegí tu nombre
          </option>
          {EQUIPO_GRUPO.map((p) => (
            <option key={p.email} value={p.email}>
              {p.nombre} {p.apellido}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-clave" className="text-sm font-medium">
          Contraseña
        </label>
        <input
          id="login-clave"
          name="clave"
          type="password"
          required
          autoComplete="current-password"
          className={campo}
        />
      </div>

      {estado.error && (
        <p role="alert" className="rounded-lg bg-error-bg px-4 py-3 text-sm font-medium text-error">
          {estado.error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="flex h-11 items-center justify-center rounded-full bg-ui-marca px-6 text-sm font-semibold text-blanco transition-all duration-200 hover:brightness-110 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-marca active:scale-[0.98] disabled:opacity-60"
      >
        {enviando ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  )
}
