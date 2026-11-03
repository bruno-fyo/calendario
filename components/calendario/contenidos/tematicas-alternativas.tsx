'use client'

import { useId, useState } from 'react'
import { X } from 'lucide-react'
import type { Rol } from '@/lib/calendario'
import { CULTIVANDO, type TemaAlternativo } from '@/lib/contenidos'
import { Seccion } from '../resumen/seccion'

type Props = {
  temas: TemaAlternativo[]
  rol: Rol
  onCambiar: (temas: TemaAlternativo[]) => void
}

export function TematicasAlternativas({ temas, rol, onCambiar }: Props) {
  const [nuevo, setNuevo] = useState('')
  const idCampo = useId()
  const deAmauta = temas.filter((t) => t.empresa === 'amauta')
  const editor = rol === 'editor'

  function agregar(e: React.FormEvent) {
    e.preventDefault()
    const texto = nuevo.trim()
    if (!texto) return
    onCambiar([...temas, { id: `alt-${Date.now()}`, empresa: 'amauta', texto }])
    setNuevo('')
  }

  return (
    <Seccion
      id="tematicas-alternativas"
      antes="Temáticas "
      clave="alternativas"
      resto=" · Amauta"
      bajada={`Temas que fueron quedando para ${CULTIVANDO}: opcionales o para reemplazar alguno del calendario tentativo.`}
    >
      {deAmauta.length === 0 ? (
        <p className="text-sm text-ui-texto2">No hay temáticas alternativas cargadas.</p>
      ) : (
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {deAmauta.map((t, i) => (
            <li
              key={t.id}
              className="flex items-start gap-3 rounded-[12px] border border-l-[3px] border-ui-linea border-l-ui-marca bg-ui-fondo p-3.5"
            >
              <span className="text-[13px] font-bold text-ui-texto2">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex-1 text-pretty text-sm leading-relaxed">{t.texto}</span>
              {editor && (
                <button
                  type="button"
                  aria-label={`Quitar «${t.texto}»`}
                  onClick={() => onCambiar(temas.filter((x) => x.id !== t.id))}
                  className="flex size-6 shrink-0 items-center justify-center rounded-full text-ui-texto2 hover:bg-ui-suave"
                >
                  <X aria-hidden className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ol>
      )}

      {editor && (
        <form onSubmit={agregar} className="flex gap-3">
          <label htmlFor={idCampo} className="sr-only">
            Nueva temática alternativa
          </label>
          <input
            id={idCampo}
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
            }}
            placeholder="Agregar una temática"
            className="campo flex-1 rounded-full px-4"
          />
          <button
            type="submit"
            disabled={!nuevo.trim()}
            className="h-[42px] shrink-0 rounded-full bg-ui-marca px-5 text-sm font-semibold text-ui-marca-tx disabled:opacity-50"
          >
            Agregar
          </button>
        </form>
      )}
    </Seccion>
  )
}
