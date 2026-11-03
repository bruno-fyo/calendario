import { haceCuanto, mesCapital, tablaTematicas, type Alerta } from '@/lib/contenidos'
import { NOMBRE_EMPRESA, type EmpresaId, type Pieza } from '@/lib/piezas'
import { cn } from '@/lib/utils'
import { Seccion } from '../resumen/seccion'

type Props = {
  todas: Pieza[]
  mes: string
  mesHoy: string
  empresas: EmpresaId[]
  onAbrir: (p: Pieza) => void
}

const CLASE_ALERTA: Record<Exclude<Alerta, null>, string> = {
  'Muy cerca de la anterior': 'bg-prod-bg text-prod',
  'Para retomar': 'bg-error-bg text-error',
  'Primera vez': 'bg-plan-bg text-plan',
  'Sin publicar': 'bg-plan-bg text-plan',
}

function Referencia({ p, mes, conHace, onAbrir }: { p?: Pieza; mes: string; conHace?: boolean; onAbrir: (p: Pieza) => void }) {
  if (!p) return <span className="text-ui-texto2">{'—'}</span>
  return (
    <button type="button" onClick={() => onAbrir(p)} className="flex flex-col text-left hover:underline">
      <span>
        {mesCapital(p.mes)}
        {conHace && ` · ${haceCuanto(p.mes, mes)}`}
      </span>
      <span className="text-[12px] text-ui-texto2">{p.tema || p.vertical}</span>
    </button>
  )
}

export function TablaTematicas({ todas, mes, mesHoy, empresas, onAbrir }: Props) {
  return (
    <Seccion
      id="tematicas"
      antes="Temáticas: "
      clave="última vez que salieron"
      bajada="Para rotar temas y no repetir: cuándo se publicó por última vez sobre cada temática y cuándo vuelve a salir. «Muy cerca de la anterior» avisa si hay menos de 3 meses entre una y otra; «Para retomar», si hace 6 meses o más que no sale y no hay nada planificado."
    >
      {empresas.map((empresa) => {
        const filas = tablaTematicas(todas, empresa, mes, mesHoy)
        const conBiblioteca = empresa === 'fyo'
        return (
          <div key={empresa} className="overflow-x-auto rounded-[14px] border border-ui-linea">
            <table className="w-full min-w-[760px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-ui-linea bg-ui-fondo text-left text-[11px] font-semibold uppercase tracking-wider text-ui-texto2">
                  <th scope="col" className="p-3">{`Temática ${NOMBRE_EMPRESA[empresa]}`}</th>
                  <th scope="col" className="p-3">Última vez que salió</th>
                  <th scope="col" className="p-3">Próxima en el calendario</th>
                  {conBiblioteca && <th scope="col" className="p-3">En la biblioteca</th>}
                  <th scope="col" className="p-3">Alerta</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.nombre} className="border-t border-ui-linea align-top">
                    <th scope="row" className="p-3 text-left font-medium">
                      {f.nombre}
                    </th>
                    <td className="p-3">
                      {f.ultima ? (
                        <Referencia p={f.ultima} mes={mes} conHace onAbrir={onAbrir} />
                      ) : (
                        <span className="italic text-ui-texto2">Sin publicaciones en el calendario</span>
                      )}
                    </td>
                    <td className="p-3">
                      <Referencia p={f.proxima} mes={mes} onAbrir={onAbrir} />
                    </td>
                    {conBiblioteca && (
                      <td className="p-3">
                        {f.biblioteca.length === 0 ? (
                          <span className="text-ui-texto2">{'—'}</span>
                        ) : (
                          <ul className="flex flex-col gap-0.5">
                            {f.biblioteca.map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        )}
                      </td>
                    )}
                    <td className="p-3">
                      {f.alerta && (
                        <span
                          className={cn(
                            'inline-flex h-5 items-center whitespace-nowrap rounded-full px-2 text-[11.5px] font-semibold',
                            CLASE_ALERTA[f.alerta],
                          )}
                        >
                          {f.alerta}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </Seccion>
  )
}
