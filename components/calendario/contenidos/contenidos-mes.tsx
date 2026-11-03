import { Check } from 'lucide-react'
import { etiquetaLarga, type Empresa, type Rol } from '@/lib/calendario'
import { CLASE_VERTICAL, CULTIVANDO, estadoDelMes, type TemaAlternativo } from '@/lib/contenidos'
import { empresasDe, type Pieza } from '@/lib/piezas'
import { cn } from '@/lib/utils'
import { Seccion } from '../resumen/seccion'
import { Biblioteca } from './biblioteca'
import { PanelAmauta, PanelFyo } from './panel-mes'
import { PlanContenidos } from './plan-contenidos'
import { Reserva } from './reserva'
import { TablaTematicas } from './tabla-tematicas'
import { TematicasAlternativas } from './tematicas-alternativas'

type Props = {
  todas: Pieza[]
  mes: string
  mesHoy: string
  empresa: Empresa
  rol: Rol
  temasAlternativos: TemaAlternativo[]
  onCambiarTemas: (t: TemaAlternativo[]) => void
  onAbrir: (p: Pieza) => void
  onActualizar: (p: Pieza) => void
}

const BAJADA_FYO =
  'fyo publica 1 contenido principal por mes (hasta 2 solo si se activa uno opcional, con aprobación y capacidad de producción), y la vertical va rotando. Todo sujeto a validación con el Equipo de Análisis.'
const BAJADA_AMAUTA = `Amauta: ${CULTIVANDO}, el espacio donde nuestros especialistas comparten criterio agronómico con productores y asesores.`

export function ContenidosMes(props: Props) {
  const { todas, mes, mesHoy, empresa, rol, onAbrir, onActualizar } = props
  const empresas = empresasDe(empresa)
  const conFyo = empresas.includes('fyo')
  const conAmauta = empresas.includes('amauta')
  const estado = estadoDelMes(todas, mes)

  const bajada = [conFyo && BAJADA_FYO, conAmauta && BAJADA_AMAUTA].filter(Boolean).join(' ')

  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-14 px-[var(--margen)] py-10">
      <Seccion
        id="titulo-pestana"
        nivel="h1"
        antes="Contenidos de "
        clave={etiquetaLarga(mes)}
        bajada={bajada}
        derecha={conFyo && <EstadoFyo estado={estado} />}
      >
        <div className={cn('grid gap-4', conFyo && conAmauta && 'lg:grid-cols-2 lg:items-start')}>
          {conFyo && (
            <PanelFyo todas={todas} mes={mes} mesHoy={mesHoy} rol={rol} onAbrir={onAbrir} onActualizar={onActualizar} />
          )}
          {conAmauta && <PanelAmauta todas={todas} mes={mes} onAbrir={onAbrir} />}
        </div>
      </Seccion>

      <PlanContenidos todas={todas} mes={mes} empresas={empresas} onAbrir={onAbrir} />
      <TablaTematicas todas={todas} mes={mes} mesHoy={mesHoy} empresas={empresas} onAbrir={onAbrir} />
      {conFyo && <Reserva todas={todas} mes={mes} rol={rol} onAbrir={onAbrir} onActualizar={onActualizar} />}
      {conFyo && <Biblioteca />}
      {conAmauta && (
        <TematicasAlternativas temas={props.temasAlternativos} rol={rol} onCambiar={props.onCambiarTemas} />
      )}
    </div>
  )
}

function EstadoFyo({ estado }: { estado: ReturnType<typeof estadoDelMes> }) {
  if (estado.tipo === 'falta') {
    return (
      <span className="inline-flex h-7 shrink-0 items-center self-start rounded-full bg-error-bg px-3 text-[12.5px] font-semibold text-error lg:self-auto">
        Falta el contenido del mes
      </span>
    )
  }
  return (
    <span className="flex shrink-0 items-center gap-2 text-[12.5px] font-semibold">
      <span className={cn('inline-flex items-center gap-1', estado.tipo === 'ok' ? 'text-ok' : 'text-error')}>
        {estado.tipo === 'ok' && <Check aria-hidden className="size-3.5" />}
        {estado.tipo === 'ok'
          ? `${estado.cantidad} ${estado.cantidad === 1 ? 'contenido' : 'contenidos'}`
          : `Se pasa: ${estado.cantidad} contenidos`}
      </span>
      {estado.verticales.map((v) => (
        <span key={v} className={cn('inline-flex h-6 items-center rounded-full px-2.5 text-[11.5px]', CLASE_VERTICAL[v])}>
          {v}
        </span>
      ))}
    </span>
  )
}
