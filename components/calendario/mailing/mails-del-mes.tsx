import { esVacio, fechaLarga } from '@/lib/ficha'
import { NOMBRE_EMPRESA, plural, type EmpresaId, type Pieza } from '@/lib/piezas'
import { LogoTinta } from '../logos'
import { EstadoPieza } from '../pieza/estado'
import { EtiquetaEjemplo } from '../resumen/seccion'

type Props = { empresa: EmpresaId; mails: Pieza[]; onAbrir: (p: Pieza) => void }

export function MailsDelMes({ empresa, mails, onAbrir }: Props) {
  const idTitulo = `mails-${empresa}`
  return (
    <section data-emp={empresa} aria-labelledby={idTitulo} className="flex flex-col gap-4 rounded-[14px] bg-ui-suave p-5 text-ui-texto">
      <div className="flex items-center justify-between gap-4">
        <span className="text-ui">
          <LogoTinta empresa={empresa} alto={empresa === 'fyo' ? 26 : 18} />
        </span>
        <span className="text-[12.5px] text-ui-texto2">{plural(mails.length, 'pieza', 'piezas')} en el mes</span>
      </div>
      <h2 id={idTitulo} className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-ui">
        <span aria-hidden className="size-2.5 rounded-sm bg-ui-marca" />
        Mailing a clientes
        <span className="sr-only">de {NOMBRE_EMPRESA[empresa]}</span>
      </h2>

      {mails.length === 0 ? (
        <p className="rounded-[10px] bg-ui-fondo px-4 py-3 text-sm text-ui-texto2">No hay envíos cargados este mes.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {mails.map((p) => {
            const detalle = [
              p.segmento && `Segmento: ${p.segmento}`,
              p.fecha_envio && `Envío: ${fechaLarga(p.fecha_envio)}`,
              p.origen && `Sale de: ${p.origen}`,
            ].filter(Boolean)
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onAbrir(p)}
                  className="grid w-full gap-1.5 rounded-[10px] bg-ui-fondo px-4 py-3 text-left transition-all duration-200 hover:bg-ui-fondo/70 md:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] md:gap-6"
                >
                  <span className="text-[13px] font-semibold">{p.tipo ?? 'Mailing'}</span>
                  <span className="flex flex-col gap-1.5">
                    <span className="flex flex-wrap items-center gap-1.5 text-sm">
                      {esVacio(p.tema) ? <em className="text-ui-texto2">A definir</em> : p.tema}
                      {p.es_ejemplo && <EtiquetaEjemplo />}
                    </span>
                    {detalle.length > 0 && <span className="text-xs text-ui-texto2">{detalle.join(' · ')}</span>}
                    <span>
                      <EstadoPieza estado={p.estado} />
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
