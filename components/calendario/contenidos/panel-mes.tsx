import { AlertTriangle } from 'lucide-react'
import type { Rol } from '@/lib/calendario'
import {
  contenidosFyoDelMes,
  CULTIVANDO,
  estadoDelMes,
  haceCuanto,
  mesCapital,
  MESES_CULTIVANDO,
  PUNTO_VERTICAL,
  reservaFyo,
  rotacionVerticales,
  verticalSugerida,
} from '@/lib/contenidos'
import { cuenta, plural, type Pieza } from '@/lib/piezas'
import { cn } from '@/lib/utils'
import { LogoTinta } from '../logos'
import { EstadoPieza } from '../pieza/estado'
import { EtiquetaEjemplo } from '../resumen/seccion'

function Caja({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-5 rounded-[14px] bg-ui-suave p-5 text-ui-texto md:p-6">{children}</div>
}

function Cabecera({ empresa, detalle }: { empresa: 'fyo' | 'amauta'; detalle: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={empresa === 'fyo' ? 'text-fyo' : 'text-am-tierra'}>
        <LogoTinta empresa={empresa} alto={empresa === 'fyo' ? 26 : 18} />
      </span>
      <span className="text-[13px] text-ui-texto2">{detalle}</span>
    </div>
  )
}

function Rotulo({ children, amauta = false }: { children: React.ReactNode; amauta?: boolean }) {
  return (
  <h3 className={cn('rotulo-grupo flex items-center gap-2', amauta ? 'text-am-tierra' : 'text-ui')}>
  <span aria-hidden className={cn('size-2 rounded-[3px]', amauta ? 'bg-am-tierra' : 'bg-ui-marca')} />
      {children}
    </h3>
  )
}

function TarjetaContenido({ p, onAbrir }: { p: Pieza; onAbrir: (p: Pieza) => void }) {
  return (
    <button
      type="button"
      onClick={() => onAbrir(p)}
      className="flex w-full flex-col gap-2 rounded-[10px] bg-ui-fondo p-4 text-left transition-all duration-200 hover:shadow-md sm:flex-row sm:gap-6"
    >
      <span className="w-48 shrink-0 text-sm font-semibold">
        {p.tipo || 'Contenido'}
        {p.prioridad === 'opcional' && (
          <span className="mt-1 block text-[12px] font-normal text-ui-texto2">Opcional activado</span>
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
          {p.tema || 'A definir'}
          {p.es_ejemplo && <EtiquetaEjemplo />}
        </span>
        {p.descripcion && <span className="text-pretty text-[13px] text-ui-texto2">{p.descripcion}</span>}
        <span className="mt-1 flex flex-wrap items-center gap-3 text-[12px]">
          {p.vertical && (
            <span className="flex items-center gap-1.5">
              <span aria-hidden className={cn('size-2.5 rounded-[3px]', PUNTO_VERTICAL[p.vertical])} />
              {p.vertical}
              {p.vertical_sugerida && <span className="text-ui-texto2">(sugerida)</span>}
            </span>
          )}
          {p.persona && <span className="text-ui-texto2">Desarrolla: {p.persona}</span>}
          <EstadoPieza estado={p.estado} />
        </span>
      </span>
    </button>
  )
}

type PropsFyo = {
  todas: Pieza[]
  mes: string
  mesHoy: string
  rol: Rol
  onAbrir: (p: Pieza) => void
  onActualizar: (p: Pieza) => void
}

export function PanelFyo({ todas, mes, mesHoy, rol, onAbrir, onActualizar }: PropsFyo) {
  const piezas = contenidosFyoDelMes(todas, mes)
  const estado = estadoDelMes(todas, mes)
  const rotacion = rotacionVerticales(todas, mes, mesHoy)
  const alternativos = estado.tipo === 'falta' ? reservaFyo(todas).filter((p) => !p.activo) : []
  const sugerida = estado.tipo === 'falta' ? verticalSugerida(todas, mes) : null

  return (
    <Caja>
      <Cabecera empresa="fyo" detalle={plural(piezas.length, 'contenido') + ' en el mes'} />

      <div className="flex flex-col gap-3">
        <Rotulo>Contenido del mes</Rotulo>
        {piezas.map((p) => (
          <TarjetaContenido key={p.id} p={p} onAbrir={onAbrir} />
        ))}

        {estado.tipo === 'sepasa' && (
          <p className="flex items-start gap-2 rounded-[10px] bg-error-bg p-3 text-[13px] text-error">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
            {`Se pasa del máximo: hay ${estado.cantidad} contenidos. Puede haber como mucho ${2}, y el segundo tiene que ser un opcional activado.`}
          </p>
        )}

        {estado.tipo === 'falta' && (
          <div className="flex flex-col gap-3 rounded-[10px] border border-dashed border-error/40 bg-ui-fondo p-4">
            <p className="flex items-start gap-2 text-sm text-error">
              <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>
                <strong className="font-semibold">Falta el contenido de este mes.</strong> Por rotación le toca a{' '}
                <strong className="font-semibold">{sugerida}</strong>.
              </span>
            </p>
            {alternativos.length > 0 ? (
              <ul className="flex flex-col divide-y divide-ui-linea">
                {alternativos.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                    <button type="button" onClick={() => onAbrir(p)} className="group flex min-w-0 flex-col text-left">
                      <span className="text-sm font-medium underline-offset-2 group-hover:underline">{p.tema}</span>
                      <span className="text-[12px] text-ui-texto2">
                        {[p.tipo, p.vertical, `Reserva de ${mesCapital(p.mes)}`].filter(Boolean).join(' · ')}
                      </span>
                    </button>
                    {rol === 'editor' && (
                      <button
                        type="button"
                        onClick={() => onActualizar({ ...p, mes, activo: true })}
                        className="h-8 shrink-0 rounded-full bg-ui px-3.5 text-[12.5px] font-semibold text-blanco"
                      >
                        Usar este mes
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-ui-texto2">No hay contenidos en la reserva para reemplazarlo.</p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Rotulo>Rotación de verticales</Rotulo>
        <ul className="flex flex-col gap-1.5">
          {rotacion.map((r) => (
            <li
              key={r.vertical}
              className={cn(
                'flex items-center justify-between gap-3 rounded-[8px] bg-ui-fondo px-3 py-2 text-[13px]',
                r.vertical === sugerida && 'ring-2 ring-error/40',
              )}
            >
              <span className="flex items-center gap-2 font-medium">
                <span aria-hidden className={cn('size-2.5 rounded-[3px]', PUNTO_VERTICAL[r.vertical])} />
                {r.vertical}
              </span>
              <span className="text-ui-texto2">
                {r.ultimo ? `Último: ${mesCapital(r.ultimo)} · ${haceCuanto(r.ultimo, mes)}` : 'Todavía no salió'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Caja>
  )
}

export function PanelAmauta({ todas, mes, onAbrir }: { todas: Pieza[]; mes: string; onAbrir: (p: Pieza) => void }) {
  const piezas = todas.filter((p) => p.empresa === 'amauta' && p.eje === 'contenidos' && p.mes === mes && cuenta(p))
  return (
    <Caja>
      <Cabecera empresa="amauta" detalle={plural(piezas.length, 'pieza') + ' en el mes'} />
      <div className="flex flex-col gap-3">
        <Rotulo amauta>{CULTIVANDO}</Rotulo>
        {piezas.length === 0 ? (
          <p className="text-pretty text-[13px] text-ui-texto2">
            {`Este mes no sale ${CULTIVANDO}: es bimestral (${MESES_CULTIVANDO}).`}
          </p>
        ) : (
          piezas.map((p) => <TarjetaContenido key={p.id} p={p} onAbrir={onAbrir} />)
        )}
      </div>
    </Caja>
  )
}
