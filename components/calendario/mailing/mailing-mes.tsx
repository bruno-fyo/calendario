'use client'

import { Info } from 'lucide-react'
import { etiquetaLarga, type Empresa } from '@/lib/calendario'
import { empresasDe, piezasDelMes, plural, type Pieza } from '@/lib/piezas'
import { Seccion } from '../resumen/seccion'
import { MailsDelMes } from './mails-del-mes'
import { PlanMailing } from './plan-mailing'

const LINEAMIENTOS = [
  <>
    Sumar <strong>newsletters masivos</strong> y comunicaciones de <strong>contenidos destacados</strong>.
  </>,
  <>
    <strong>fyo</strong> manda <strong>4 news externos por ejercicio</strong>, uno por trimestre.
  </>,
]

const BAJADA: Record<Empresa, string> = {
  todas: 'fyo: news externo trimestral y mails a clientes. Amauta: news externo, news de producto y Cultivando conocimientos.',
  fyo: 'News externo trimestral (4 envíos por ejercicio) y, aparte, los mails a clientes de cada mes.',
  amauta: 'News externo, news de producto y Cultivando conocimientos: qué recibe cada mes nuestra base de clientes.',
}

type Props = {
  todas: Pieza[]
  mes: string
  empresa: Empresa
  onAbrir: (p: Pieza) => void
}

export function MailingMes({ todas, mes, empresa, onAbrir }: Props) {
  const empresas = empresasDe(empresa)
  const delMes = piezasDelMes(todas, mes, empresas).filter((p) => p.eje === 'mailing')

  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-14 px-[var(--margen)] py-10">
      <Seccion id="titulo-pestana" nivel="h1" antes="Mailing a clientes · " clave={etiquetaLarga(mes)} bajada={BAJADA[empresa]}>
        <div className={empresas.length > 1 ? 'grid gap-4 lg:grid-cols-2' : 'flex flex-col'}>
          {empresas.map((e) => (
            <MailsDelMes key={e} empresa={e} mails={delMes.filter((p) => p.empresa === e)} onAbrir={onAbrir} />
          ))}
        </div>
      </Seccion>

      <Seccion
        id="plan-mailing"
        antes="Plan de "
        clave="mailing"
        resto=" por mes"
        bajada={`${plural(delMes.length, 'envío', 'envíos')} en ${etiquetaLarga(mes)}.`}
      >
        <aside aria-labelledby="lineamientos-mailing" className="flex flex-col gap-3 rounded-[14px] bg-ui-suave p-5">
          <h3 id="lineamientos-mailing" className="text-[12.5px] font-bold uppercase tracking-wide text-ui">
            Lineamientos acordados
          </h3>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
            {LINEAMIENTOS.map((l, i) => (
              <li key={i} className="text-pretty">
                {l}
              </li>
            ))}
          </ul>
          <p className="text-xs text-ui-texto2">
            Reunión de seguimiento · 3 de noviembre de 2026 · la estructura de los newsletters está pendiente
          </p>
        </aside>

        {empresas.includes('amauta') && (
          <p
            data-emp="amauta"
            className="flex items-start gap-2.5 rounded-[10px] border-l-[3px] border-l-am-verde bg-ui-suave px-4 py-3 text-[13.5px] leading-relaxed text-ui-texto"
          >
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-ui-texto2" />
            <span className="text-pretty">
              <strong>Amauta intercala:</strong> un mes News externo y el siguiente News de producto + Cultivando
              conocimientos (los meses en que sale el contenido).
            </span>
          </p>
        )}

        <PlanMailing todas={todas} empresas={empresas} mes={mes} onAbrir={onAbrir} />
        <p className="text-xs text-ui-texto2">
          Las filas de newsletter masivo, contenido destacado y comunicación de evento aparecen cuando se carga el primer
          envío de ese tipo.
        </p>
      </Seccion>
    </div>
  )
}
