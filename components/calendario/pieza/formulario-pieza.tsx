'use client'

import { useId, useMemo, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { etiquetaLarga, mesesFiscales } from '@/lib/calendario'
import {
  CATEGORIAS_AMAUTA,
  EJES_COM_PRENSA,
  EJES_COM_REDES,
  EQUIPO,
  ESTADOS,
  EVENTOS,
  FORMATOS_REDES,
  MEDIOS_SUGERIDOS,
  NOMBRE_EJE,
  normalizarPieza,
  piezaNueva,
  pestanasCopy,
  REDES_POR_EMPRESA,
  TEMATICAS,
  TIPOS_CONTENIDO_FYO,
  TIPOS_MAILING,
  TIPOS_PIEZA_AMAUTA,
  TIPOS_PRENSA,
  VALIDACIONES,
  VERTICALES,
} from '@/lib/ficha'
import type { Diseno, EmpresaId, Eje, Pieza, Resultados } from '@/lib/piezas'
import { Modal } from './modal'

type Props = {
  inicial: Pieza
  nueva: boolean
  onCancelar: () => void
  onGuardar: (p: Pieza) => void
  /** Nombres de los eventos cargados (incluye los dados de alta en la pestaña Mailing). */
  eventos?: string[]
  }

const TIPOS_CONTENIDO_AMAUTA = ['Cultivando conocimientos', 'Informe', 'Webinar', 'Jornada']

export function FormularioPieza({ inicial, nueva, onCancelar, onGuardar, eventos = [] }: Props) {
  const idTitulo = useId()
  const idForm = useId()
  const [p, setP] = useState<Pieza>(inicial)
  const meses = useMemo(() => mesesFiscales(), [])

  const set = <K extends keyof Pieza>(k: K, v: Pieza[K]) => setP((x) => ({ ...x, [k]: v }))
  const setDiseno = (cambio: Partial<Diseno>) => setP((x) => ({ ...x, diseno: { ...x.diseno, ...cambio } }))
  const setRes = (cambio: Partial<Resultados>) => setP((x) => ({ ...x, resultados: { ...x.resultados, ...cambio } }))

  function cambiarBase(empresa: EmpresaId, eje: Eje) {
    const base = piezaNueva(empresa, eje, p.mes)
    setP({
      ...base,
      id: p.id,
      tema: p.tema,
      responsable: p.responsable,
      estado: p.estado,
      fecha: p.fecha,
      ...(eje === p.eje ? { ...p, empresa, redes: p.redes?.filter((r) => REDES_POR_EMPRESA[empresa].includes(r)) } : {}),
    })
  }

  const fyo = p.empresa === 'fyo'
  const tematicasEmpresa = TEMATICAS.filter((t) => t.empresa === p.empresa).map((t) => t.nombre)

  const pie = (
    <>
      <p className="mr-auto text-xs text-ui-texto2">{'Los campos vacíos se muestran como "A definir".'}</p>
      <button
        type="button"
        onClick={onCancelar}
        className="flex h-10 items-center rounded-full border border-ui-linea px-5 text-sm transition-all duration-200 hover:bg-ui-suave"
      >
        Cancelar
      </button>
      <button
        type="submit"
        form={idForm}
        className="flex h-10 items-center rounded-full bg-ui-marca px-5 text-sm font-semibold text-ui-marca-tx transition-all duration-200 hover:opacity-90"
      >
        Guardar
      </button>
    </>
  )

  return (
    <Modal
      empresa={p.empresa}
      titulo={nueva ? 'Agregar pieza' : 'Editar'}
      idTitulo={idTitulo}
      onCerrar={onCancelar}
      pie={pie}
    >
      <form
        id={idForm}
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          onGuardar(normalizarPieza(p))
        }}
      >
        <Fila>
          <Selector
            etiqueta="Empresa"
            valor={p.empresa}
            opciones={[
              ['fyo', 'fyo'],
              ['amauta', 'Amauta'],
            ]}
            onCambiar={(v) => cambiarBase(v as EmpresaId, p.eje)}
          />
          <Selector
            etiqueta="Eje"
            valor={p.eje}
            opciones={(Object.keys(NOMBRE_EJE) as Eje[]).map((e) => [e, NOMBRE_EJE[e]])}
            onCambiar={(v) => cambiarBase(p.empresa, v as Eje)}
          />
        </Fila>

        {p.eje === 'contenidos' && fyo && (
          <>
            <Fila>
              <Selector etiqueta="Tipo" valor={p.tipo} opciones={TIPOS_CONTENIDO_FYO} onCambiar={(v) => set('tipo', v)} />
              <SelectorMes meses={meses} valor={p.mes} onCambiar={(v) => set('mes', v)} />
            </Fila>
            {p.tipo === 'Campaña de comunicación' && (
              <Fila>
                <Texto etiqueta="Nombre de la campaña" valor={p.campania_nombre} onCambiar={(v) => set('campania_nombre', v)} />
                <Texto etiqueta="Tipo de contenido" valor={p.campania_tipo} onCambiar={(v) => set('campania_tipo', v)} />
              </Fila>
            )}
            <Fila>
              <Selector etiqueta="Vertical" valor={p.vertical} opciones={VERTICALES} onCambiar={(v) => set('vertical', v)} />
              <Texto etiqueta="Plan editorial" valor={p.plan_id} onCambiar={(v) => set('plan_id', v)} placeholder="Ej.: PLAN-01" />
            </Fila>
            <Fila>
              <Selector
                etiqueta="Prioridad"
                valor={p.prioridad}
                opciones={[
                  ['principal', 'Principal'],
                  ['secundaria', 'Secundaria'],
                ]}
                onCambiar={(v) => set('prioridad', v)}
              />
              <Selector etiqueta="Validación" valor={p.validacion} opciones={VALIDACIONES} onCambiar={(v) => set('validacion', v)} />
            </Fila>
            <Fila>
              <Texto etiqueta="Valida" valor={p.validador} onCambiar={(v) => set('validador', v)} />
              <Texto etiqueta="Equipo" valor={p.equipo} onCambiar={(v) => set('equipo', v)} />
            </Fila>
            <Tematicas opciones={tematicasEmpresa} valor={p.tematicas} onCambiar={(v) => set('tematicas', v)} />
            <Texto etiqueta="Tema" valor={p.tema} onCambiar={(v) => set('tema', v)} />
            <Area etiqueta="Descripción" valor={p.descripcion} onCambiar={(v) => set('descripcion', v)} />
            <Area etiqueta="Observaciones" valor={p.observaciones} onCambiar={(v) => set('observaciones', v)} />
          </>
        )}

        {p.eje === 'contenidos' && !fyo && (
          <>
            <Fila>
              <Selector etiqueta="Tipo" valor={p.tipo} opciones={TIPOS_CONTENIDO_AMAUTA} onCambiar={(v) => set('tipo', v)} />
              <SelectorMes meses={meses} valor={p.mes} onCambiar={(v) => set('mes', v)} />
            </Fila>
            <Tematicas opciones={tematicasEmpresa} valor={p.tematicas} onCambiar={(v) => set('tematicas', v)} />
            <Fila>
              <Texto etiqueta="Especialista" valor={p.persona} onCambiar={(v) => set('persona', v)} />
              <Texto etiqueta="Temática" valor={p.tema} onCambiar={(v) => set('tema', v)} />
            </Fila>
            <Area etiqueta="Descripción" valor={p.descripcion} onCambiar={(v) => set('descripcion', v)} />
            <Casilla etiqueta="Fecha tentativa" valor={p.tentativo} onCambiar={(v) => set('tentativo', v)} />
          </>
        )}

        {p.eje === 'rrss' && (
          <>
            <Fila>
              <Fecha etiqueta="Fecha de salida" valor={p.fecha} onCambiar={(v) => set('fecha', v)} />
              <Selector etiqueta="Eje de comunicación" valor={p.eje_com} opciones={EJES_COM_REDES} onCambiar={(v) => set('eje_com', v)} />
            </Fila>
            <Redes empresa={p.empresa} valor={p.redes ?? []} onCambiar={(v) => set('redes', v)} />
            <Selector etiqueta="Feed / story" valor={p.formato} opciones={FORMATOS_REDES} onCambiar={(v) => set('formato', v)} />
            {!fyo && (
              <Fila>
                <Selector etiqueta="Categoría" valor={p.categoria} opciones={CATEGORIAS_AMAUTA} onCambiar={(v) => set('categoria', v)} />
                <Selector etiqueta="Tipo de pieza" valor={p.tipo_pieza} opciones={TIPOS_PIEZA_AMAUTA} onCambiar={(v) => set('tipo_pieza', v)} />
              </Fila>
            )}
            <Texto etiqueta="Título de la temática del posteo" valor={p.tema} onCambiar={(v) => set('tema', v)} />

            <Grupo titulo="Copy sugerido">
              {pestanasCopy(p).length === 0 ? (
                <p className="text-[13px] text-ui-texto2">Elegí al menos una red para cargar el copy.</p>
              ) : (
                pestanasCopy(p).map((red) => (
                  <Area
                    key={red}
                    etiqueta={red}
                    valor={p.copy?.[red]}
                    filas={red === 'Story' ? 2 : 4}
                    onCambiar={(v) => setP((x) => ({ ...x, copy: { ...x.copy, [red]: v } }))}
                  />
                ))
              )}
            </Grupo>

            <Grupo titulo="Necesidad de diseño">
              <Fila>
                <Selector
                  etiqueta="¿Requiere pieza nueva?"
                  valor={p.diseno?.requiere === false ? 'no' : 'si'}
                  opciones={[
                    ['si', 'Sí'],
                    ['no', 'No'],
                  ]}
                  onCambiar={(v) => setDiseno({ requiere: v === 'si' })}
                />
                <Texto etiqueta="Tipo de pieza" valor={p.diseno?.pieza} onCambiar={(v) => setDiseno({ pieza: v })} />
              </Fila>
              <Area
                etiqueta="Medidas (una por línea)"
                valor={p.diseno?.medidas?.join('\n')}
                filas={2}
                onCambiar={(v) => setDiseno({ medidas: v.split('\n') })}
              />
              <Area
                etiqueta="Qué muestra cada placa (una por línea)"
                valor={p.diseno?.placas?.join('\n')}
                filas={5}
                onCambiar={(v) => setDiseno({ placas: v.split('\n') })}
              />
              <Area etiqueta="Notas para el proveedor" valor={p.diseno?.notas} onCambiar={(v) => setDiseno({ notas: v })} />
            </Grupo>

            <Grupo titulo="Resultados (después de publicar)">
              <Fila>
                <Numero etiqueta="Alcance" valor={p.resultados?.alcance} onCambiar={(v) => setRes({ alcance: v })} />
                <Numero etiqueta="Interacciones" valor={p.resultados?.interacciones} onCambiar={(v) => setRes({ interacciones: v })} />
              </Fila>
              <Fila>
                <Numero etiqueta="Clics" valor={p.resultados?.clics} onCambiar={(v) => setRes({ clics: v })} />
                <Texto
                  etiqueta="Notas de desempeño"
                  valor={p.resultados?.notas}
                  placeholder="Ej.: el carrusel rindió más que la placa"
                  onCambiar={(v) => setRes({ notas: v })}
                />
              </Fila>
            </Grupo>
          </>
        )}

        {p.eje === 'prensa' && (
          <>
            <Fila>
              <Fecha etiqueta="Fecha" valor={p.fecha} onCambiar={(v) => set('fecha', v)} />
              <Fecha etiqueta="Hasta (si es un banner)" valor={p.fecha_fin} onCambiar={(v) => set('fecha_fin', v)} />
            </Fila>
            <Fila>
              <Selector
                etiqueta="Eje de comunicación"
                valor={p.eje_com}
                opciones={EJES_COM_PRENSA[p.empresa]}
                onCambiar={(v) => set('eje_com', v)}
              />
              <Selector etiqueta="Tipo de contenido" valor={p.formato} opciones={TIPOS_PRENSA} onCambiar={(v) => set('formato', v)} />
            </Fila>
            <Texto etiqueta="Medio" valor={p.medio} sugerencias={MEDIOS_SUGERIDOS} onCambiar={(v) => set('medio', v)} />
            <Texto etiqueta="Tema / vocero" valor={p.tema} onCambiar={(v) => set('tema', v)} />
            <Casilla etiqueta="Fecha tentativa" valor={p.tentativo} onCambiar={(v) => set('tentativo', v)} />
          </>
        )}

        {p.eje === 'mailing' && (
          <>
            <Fila>
              <Selector etiqueta="Tipo" valor={p.tipo} opciones={TIPOS_MAILING} onCambiar={(v) => set('tipo', v)} />
              <SelectorMes meses={meses} valor={p.mes} onCambiar={(v) => set('mes', v)} />
            </Fila>
            <Texto etiqueta="Tema" valor={p.tema} onCambiar={(v) => set('tema', v)} />
            <Fila>
              <Texto etiqueta="Segmento" valor={p.segmento} onCambiar={(v) => set('segmento', v)} />
              <Fecha etiqueta="Fecha de envío" valor={p.fecha_envio} onCambiar={(v) => set('fecha_envio', v)} />
            </Fila>
            {p.tipo === 'Comunicación de evento' && (
              <Selector etiqueta="Evento" valor={p.evento} opciones={[...new Set([...eventos, ...EVENTOS.map((e) => e.nombre)])]} onCambiar={(v) => set('evento', v)} />
            )}
            <Texto etiqueta="Contenido de origen" valor={p.origen} onCambiar={(v) => set('origen', v)} />
          </>
        )}

        <Fila>
          <Texto etiqueta="Responsable" valor={p.responsable} sugerencias={EQUIPO} onCambiar={(v) => set('responsable', v)} />
          <Selector etiqueta="Estado" valor={p.estado} opciones={[...ESTADOS]} vacio={false} onCambiar={(v) => set('estado', v)} />
        </Fila>
      </form>
    </Modal>
  )
}

/* ─── Campos ─── */

function Fila({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
}

function Etiqueta({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-[13px] font-semibold">
      {children}
    </label>
  )
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4 rounded-2xl border border-ui-linea px-4 pb-4 pt-2">
      <legend className="px-1.5 text-sm font-bold">{titulo}</legend>
      {children}
    </fieldset>
  )
}

function Texto({
  etiqueta,
  valor,
  onCambiar,
  placeholder,
  sugerencias,
}: {
  etiqueta: string
  valor?: string
  onCambiar: (v: string) => void
  placeholder?: string
  sugerencias?: string[]
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Etiqueta htmlFor={id}>{etiqueta}</Etiqueta>
      <input
        id={id}
        className="campo"
        value={valor ?? ''}
        placeholder={placeholder}
        list={sugerencias ? `${id}-lista` : undefined}
        onChange={(e) => onCambiar(e.target.value)}
      />
      {sugerencias && (
        <datalist id={`${id}-lista`}>
          {sugerencias.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </div>
  )
}

function Area({
  etiqueta,
  valor,
  onCambiar,
  filas = 3,
}: {
  etiqueta: string
  valor?: string
  onCambiar: (v: string) => void
  filas?: number
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Etiqueta htmlFor={id}>{etiqueta}</Etiqueta>
      <textarea id={id} className="campo" rows={filas} value={valor ?? ''} onChange={(e) => onCambiar(e.target.value)} />
    </div>
  )
}

function Numero({ etiqueta, valor, onCambiar }: { etiqueta: string; valor?: number; onCambiar: (v?: number) => void }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Etiqueta htmlFor={id}>{etiqueta}</Etiqueta>
      <input
        id={id}
        type="number"
        min={0}
        inputMode="numeric"
        className="campo"
        value={valor ?? ''}
        onChange={(e) => onCambiar(e.target.value === '' ? undefined : Number(e.target.value))}
      />
    </div>
  )
}

function Fecha({ etiqueta, valor, onCambiar }: { etiqueta: string; valor?: string; onCambiar: (v: string) => void }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Etiqueta htmlFor={id}>{etiqueta}</Etiqueta>
      <input id={id} type="date" className="campo" value={valor ?? ''} onChange={(e) => onCambiar(e.target.value)} />
    </div>
  )
}

function Selector({
  etiqueta,
  valor,
  opciones,
  onCambiar,
  vacio = true,
}: {
  etiqueta: string
  valor?: string
  opciones: (string | readonly [string, string])[]
  onCambiar: (v: string) => void
  vacio?: boolean
}) {
  const id = useId()
  const pares = opciones.map((o) => (typeof o === 'string' ? ([o, o] as const) : o))
  const fuera = valor && !pares.some(([v]) => v === valor)
  return (
    <div className="flex flex-col gap-1.5">
      <Etiqueta htmlFor={id}>{etiqueta}</Etiqueta>
      <select id={id} className="campo" value={valor ?? ''} onChange={(e) => onCambiar(e.target.value)}>
        {vacio && <option value="">A definir</option>}
        {fuera && <option value={valor}>{valor}</option>}
        {pares.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  )
}

function SelectorMes({ meses, valor, onCambiar }: { meses: string[]; valor: string; onCambiar: (v: string) => void }) {
  return (
    <Selector
      etiqueta="Mes"
      valor={valor}
      vacio={false}
      opciones={meses.map((m) => [m, etiquetaLarga(m).replace(/^./, (c) => c.toUpperCase())] as const)}
      onCambiar={onCambiar}
    />
  )
}

function Casilla({ etiqueta, valor, onCambiar }: { etiqueta: string; valor?: boolean; onCambiar: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" className="size-4 accent-ui-marca" checked={Boolean(valor)} onChange={(e) => onCambiar(e.target.checked)} />
      {etiqueta}
    </label>
  )
}

function Chips({
  etiqueta,
  opciones,
  valor,
  onCambiar,
}: {
  etiqueta: string
  opciones: string[]
  valor: string[]
  onCambiar: (v: string[]) => void
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-[13px] font-semibold">{etiqueta}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => {
          const activo = valor.includes(o)
          return (
            <label
              key={o}
              className={cn(
                'flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[13px] transition-all duration-200',
                activo ? 'border-ui-marca bg-ui-suave font-medium' : 'border-ui-linea hover:bg-ui-suave',
              )}
            >
              <input
                type="checkbox"
                className="size-3.5 accent-ui-marca"
                checked={activo}
                onChange={() => onCambiar(activo ? valor.filter((x) => x !== o) : [...valor, o])}
              />
              {o}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function Redes({ empresa, valor, onCambiar }: { empresa: EmpresaId; valor: string[]; onCambiar: (v: string[]) => void }) {
  return <Chips etiqueta="Red social" opciones={REDES_POR_EMPRESA[empresa]} valor={valor} onCambiar={onCambiar} />
}

function Tematicas({ opciones, valor, onCambiar }: { opciones: string[]; valor?: string[]; onCambiar: (v: string[]) => void }) {
  const lista = [...new Set([...opciones, ...(valor ?? [])])]
  if (lista.length === 0) return null
  return <Chips etiqueta="Temáticas" opciones={lista} valor={valor ?? []} onCambiar={onCambiar} />
}
