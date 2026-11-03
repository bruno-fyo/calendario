import type { CSSProperties } from 'react'
import { FileText, Mail, Megaphone, Newspaper, type LucideIcon } from 'lucide-react'
import type { Pestana } from '@/lib/calendario'
import { NOMBRE_EMPRESA, type Eje, type EmpresaId, type Pieza } from '@/lib/piezas'

type Cuadrante = { eje: Eje; pestana: Pestana; label: string; icono: LucideIcon; color: string; texto: string }

const CUADRANTES: Cuadrante[] = [
  { eje: 'contenidos', pestana: 'contenidos', label: 'Contenidos', icono: FileText, color: 'var(--c-contenidos)', texto: 'var(--blanco)' },
  { eje: 'rrss', pestana: 'redes', label: 'Redes sociales', icono: Megaphone, color: 'var(--c-redes)', texto: 'var(--c-redes-tx)' },
  { eje: 'prensa', pestana: 'prensa', label: 'Prensa', icono: Newspaper, color: 'var(--c-prensa)', texto: 'var(--blanco)' },
  { eje: 'mailing', pestana: 'mailing', label: 'Mailing', icono: Mail, color: 'var(--c-mailing)', texto: 'var(--blanco)' },
]

type Props = {
  piezas: Pieza[]
  empresas: EmpresaId[]
  onIrA: (p: Pestana) => void
}

export function Cuadrantes({ piezas, empresas, onIrA }: Props) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {CUADRANTES.map((c) => {
        const delEje = piezas.filter((p) => p.eje === c.eje)
        const Icono = c.icono
        return (
          <li key={c.eje}>
            <button
              type="button"
              onClick={() => onIrA(c.pestana)}
              style={{ '--c': c.color, '--c-tx': c.texto } as CSSProperties}
              className="flex h-full w-full flex-col gap-3 rounded-[14px] border border-t-[3px] border-ui-linea border-t-[var(--c)] bg-[color-mix(in_srgb,var(--c)_7%,var(--ui-fondo))] p-4 text-left transition-all duration-200 hover:shadow-md md:p-5"
            >
              <span className="flex items-center gap-2.5">
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--c)] text-[var(--c-tx)]"
                >
                  <Icono className="size-4" />
                </span>
                <span className="rotulo-grupo text-ui-texto">{c.label}</span>
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="text-[38px] font-bold leading-none text-ui-texto">{delEje.length}</span>
                <span aria-hidden className="h-1 w-6 rounded-full bg-[var(--c)]" />
              </span>
              <span className="flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-ui-texto2">
                {empresas.map((e) => (
                  <span key={e}>
                    {NOMBRE_EMPRESA[e]}{' '}
                    <strong className="font-bold text-ui-texto">{delEje.filter((p) => p.empresa === e).length}</strong>
                  </span>
                ))}
              </span>
              <span className="sr-only">{`Ir a ${c.label}`}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
