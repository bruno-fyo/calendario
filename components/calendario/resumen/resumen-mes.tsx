import { Info } from 'lucide-react'
import { etiquetaLarga, type Empresa, type Pestana, type Rol } from '@/lib/calendario'
import { empresasDe, NOMBRE_EMPRESA, piezasDelMes, type Pendiente, type Pieza } from '@/lib/piezas'
import { AgendaMes } from './agenda-mes'
import { Cuadrantes } from './cuadrantes'
import { IndicadoresEje } from './indicadores-eje'
import { PendientesEquipo } from './pendientes-equipo'
import { Seccion } from './seccion'

// Pausado a pedido del equipo; los pendientes guardados se conservan. Poner en true para volver a mostrarlo.
const MOSTRAR_PENDIENTES = false

type Props = {
  todas: Pieza[]
  onAbrir: (p: Pieza) => void
  mes: string
  empresa: Empresa
  hoy: string
  rol: Rol
  pendientes: Pendiente[]
  onCambiarPendientes: (lista: Pendiente[]) => void
  onIrA: (p: Pestana) => void
}

export function ResumenMes({ todas, onAbrir, mes, empresa, hoy, rol, pendientes, onCambiarPendientes, onIrA }: Props) {
  const empresas = empresasDe(empresa)
  const piezas = piezasDelMes(todas, mes, empresas)
  const hayEjemplos = piezas.some((p) => p.es_ejemplo)

  const [nombreMes, anio] = etiquetaLarga(mes).split(' ')
  const desglose = empresas.map((e) => `${piezas.filter((p) => p.empresa === e).length} de ${NOMBRE_EMPRESA[e]}`)
  const bajada =
    piezas.length === 0
      ? 'No hay piezas planificadas para este mes.'
      : `${piezas.length} ${piezas.length === 1 ? 'pieza planificada' : 'piezas planificadas'}${
          empresas.length > 1 ? `: ${desglose.join(' y ')}` : ` ${desglose[0].replace(/^\d+ /, '')}`
        }.`

  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-14 px-[var(--margen)] py-10">
      <div className="flex flex-col gap-6">
        <Seccion
          id="titulo-pestana"
          nivel="h1"
          clave={nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1)}
          resto={` ${anio}`}
          bajada={bajada}
        />
        {hayEjemplos && (
          <p className="flex items-start gap-2.5 rounded-[14px] border border-prod/25 bg-prod-bg p-4 text-[13px] leading-relaxed text-prod">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span className="text-pretty">
              <strong className="font-semibold">Contenido simulado.</strong> Algunas piezas de este mes son ejemplos
              tentativos para probar la herramienta; están marcadas con la etiqueta «Ejemplo».
            </span>
          </p>
        )}
        <Cuadrantes piezas={piezas} empresas={empresas} onIrA={onIrA} />
      </div>

      <AgendaMes todas={todas} onAbrir={onAbrir} mes={mes} empresas={empresas} hoy={hoy} />
      <IndicadoresEje todas={todas} mes={mes} empresas={empresas} />
      {MOSTRAR_PENDIENTES && (
        <PendientesEquipo pendientes={pendientes} rol={rol} hoy={hoy} onCambiar={onCambiarPendientes} />
      )}
    </div>
  )
}
