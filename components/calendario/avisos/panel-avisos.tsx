'use client'

import { useMemo, useState, useTransition } from 'react'
import { Check, Info, Send } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  armarAvisos,
  DOMINIOS_PERMITIDOS,
  emailValido,
  TIPOS_AVISO,
  type ConfigAvisos,
  type DatosAvisos,
  type Miembro,
  type TipoAviso,
} from '@/lib/avisos'
import { htmlAviso } from '@/lib/avisos-mail'
import type { EmpresaId } from '@/lib/piezas'
import { enviarAvisosAhora, type ResultadoAvisos } from '@/app/actions/avisos'
import { Modal } from '../pieza/modal'
import { AvisoPieza } from './aviso-pieza'

type Props = {
  empresa: EmpresaId
  hoy: string
  datos: DatosAvisos
  equipo: Miembro[]
  config: ConfigAvisos
  onCambiarEquipo: (e: Miembro[]) => void
  onCambiarConfig: (c: ConfigAvisos) => void
  onCerrar: () => void
}

const CLAVE_CONFIG: Record<TipoAviso, keyof ConfigAvisos> = {
  resumen: 'resumen',
  'vence-pieza': 'vencePieza',
  'vence-pendiente': 'vencePendiente',
}

export function PanelAvisos({ empresa, hoy, datos, equipo, config, onCambiarEquipo, onCambiarConfig, onCerrar }: Props) {
  const [modo, setModo] = useState<'pieza' | 'automaticos'>('pieza')
  const [persona, setPersona] = useState(equipo[0]?.nombre ?? '')
  const [tipo, setTipo] = useState<TipoAviso>('resumen')
  const [resultado, setResultado] = useState<ResultadoAvisos | null>(null)
  const [enviando, iniciar] = useTransition()

  const miembro = equipo.find((m) => m.nombre === persona)
  const conMail = equipo.filter((m) => m.activo && emailValido(m.email)).length

  const aviso = useMemo(() => {
    if (!miembro) return undefined
    const forzado = { ...config, [CLAVE_CONFIG[tipo]]: true }
    return armarAvisos(datos, [{ ...miembro, activo: true }], forzado, hoy, [tipo])[0]
  }, [datos, miembro, config, hoy, tipo])

  const cambiarMiembro = (nombre: string, cambios: Partial<Miembro>) =>
    onCambiarEquipo(equipo.map((m) => (m.nombre === nombre ? { ...m, ...cambios } : m)))

  const enviar = () => {
    if (!miembro) return
    setResultado(null)
    iniciar(async () => {
      setResultado(
        await enviarAvisosAhora({
          datos,
          equipo,
          config: { ...config, [CLAVE_CONFIG[tipo]]: true },
          tipo,
          soloPara: miembro.nombre,
        }),
      )
    })
  }

  const puedeEnviar = Boolean(miembro && emailValido(miembro.email) && aviso)

  return (
    <Modal empresa={empresa} titulo="Avisos por mail" idTitulo="titulo-avisos" onCerrar={onCerrar}>
      <div className="flex flex-col gap-8">
        <Chips
          etiqueta="Qué querés hacer"
          opciones={[
            { id: 'pieza', label: 'Avisar sobre una pieza' },
            { id: 'automaticos', label: 'Avisos automáticos' },
          ]}
          valor={modo}
          onCambiar={(v) => setModo(v as 'pieza' | 'automaticos')}
        />

        {modo === 'pieza' ? (
          <section aria-labelledby="av-pieza" className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h3 id="av-pieza" className="text-[15px] font-bold">
                Avisar sobre una pieza
              </h3>
              <p className="text-pretty text-[13px] leading-relaxed text-ui-texto2">
                Elegí una pieza, a quién le llega y, si querés, sumá un mensaje. Se manda una sola vez, en el momento.
              </p>
            </div>
            <AvisoPieza hoy={hoy} piezas={datos.piezas} equipo={equipo} />
          </section>
        ) : (
        <>
        <section aria-labelledby="av-equipo" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="av-equipo" className="text-[15px] font-bold">
              Equipo
            </h3>
            <span className="text-xs font-medium text-ui-texto2">
              {conMail} de {equipo.length} con mail
            </span>
          </div>
          <p className="text-pretty text-[13px] leading-relaxed text-ui-texto2">
            Cada uno recibe solo lo que tiene a su nombre en el campo Responsable. Si una pieza tiene varios
            (por ejemplo, “Bruno, Martina”), les llega a todos.
          </p>
          <ul className="flex flex-col gap-2">
            {equipo.map((m) => {
              const invalido = m.email.trim() !== '' && !emailValido(m.email)
              return (
                <li
                  key={m.nombre}
                  className="flex flex-col gap-2 rounded-[12px] bg-ui-suave p-3 transition-colors duration-200 hover:bg-ui-linea/60 sm:flex-row sm:items-center"
                >
                  <label className="flex w-32 shrink-0 cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={m.activo}
                      onChange={(e) => cambiarMiembro(m.nombre, { activo: e.target.checked })}
                      className="size-4 cursor-pointer accent-[var(--ui)]"
                    />
                    <span className={cn('text-sm font-semibold', !m.activo && 'text-ui-texto2 line-through')}>
                      {m.nombre}
                    </span>
                  </label>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <label htmlFor={`mail-${m.nombre}`} className="sr-only">
                      Mail de {m.nombre}
                    </label>
                    <input
                      id={`mail-${m.nombre}`}
                      type="email"
                      inputMode="email"
                      autoComplete="off"
                      value={m.email}
                      onChange={(e) => cambiarMiembro(m.nombre, { email: e.target.value })}
                      placeholder={`${m.nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}@fyo.com`}
                      aria-invalid={invalido}
                      className={cn(
                        'h-10 w-full rounded-[9px] border bg-ui-fondo px-3 text-sm text-ui-texto placeholder:text-ui-texto2/60 transition-colors duration-200 hover:border-ui-texto2/50 focus-visible:border-ui',
                        invalido ? 'border-error' : 'border-ui-linea',
                      )}
                    />
                    {invalido && (
                      <span className="text-xs font-medium text-error">
                        Tiene que ser un mail de {DOMINIOS_PERMITIDOS.map((d) => `@${d}`).join(' o ')}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-labelledby="av-tipos" className="flex flex-col gap-3">
          <h3 id="av-tipos" className="text-[15px] font-bold">
            Qué se manda
          </h3>
          <ul className="flex flex-col gap-2">
            {TIPOS_AVISO.map((t) => {
              const clave = CLAVE_CONFIG[t.id]
              const activo = Boolean(config[clave])
              return (
                <li key={t.id}>
                  <label className="group flex cursor-pointer items-start gap-3 rounded-[12px] border border-ui-linea p-3 transition-all duration-200 hover:border-ui-texto2/40 hover:bg-ui-suave has-[:checked]:border-ui/40">
                    <input
                      type="checkbox"
                      checked={activo}
                      onChange={(e) => onCambiarConfig({ ...config, [clave]: e.target.checked })}
                      className="mt-0.5 size-4 cursor-pointer accent-[var(--ui)]"
                    />
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold">{t.label}</span>
                      <span className="text-[12.5px] leading-relaxed text-ui-texto2">{t.cuando}</span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
          <label className="flex flex-wrap items-center gap-2 text-[13px] text-ui-texto2">
            Avisar los vencimientos
            <select
              value={config.diasAntes}
              onChange={(e) => onCambiarConfig({ ...config, diasAntes: Number(e.target.value) })}
              className="h-9 cursor-pointer rounded-[9px] border border-ui-linea bg-ui-fondo px-2.5 text-sm font-semibold text-ui-texto transition-colors duration-200 hover:border-ui-texto2/50"
            >
              {[1, 2, 3, 5, 7].map((n) => (
                <option key={n} value={n}>
                  {n === 1 ? '1 día' : `${n} días`}
                </option>
              ))}
            </select>
            antes
          </label>
        </section>

        <section aria-labelledby="av-preview" className="flex flex-col gap-3">
          <h3 id="av-preview" className="text-[15px] font-bold">
            Vista previa
          </h3>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <Chips
              etiqueta="Persona"
              opciones={equipo.map((m) => ({ id: m.nombre, label: m.nombre }))}
              valor={persona}
              onCambiar={(v) => {
                setPersona(v)
                setResultado(null)
              }}
            />
          </div>
          <Chips
            etiqueta="Tipo de aviso"
            opciones={TIPOS_AVISO.map((t) => ({ id: t.id, label: t.label }))}
            valor={tipo}
            onCambiar={(v) => {
              setTipo(v as TipoAviso)
              setResultado(null)
            }}
          />

          {aviso ? (
            <div className="flex flex-col overflow-hidden rounded-[14px] border border-ui-linea">
              <div className="flex flex-col gap-0.5 border-b border-ui-linea bg-ui-suave px-4 py-3 text-[13px]">
                <span>
                  <span className="text-ui-texto2">Para: </span>
                  <span className="font-semibold">{miembro?.email || `${persona} (sin mail cargado)`}</span>
                </span>
                <span>
                  <span className="text-ui-texto2">Asunto: </span>
                  <span className="font-semibold">{aviso.asunto}</span>
                </span>
              </div>
              <iframe
                title={`Vista previa del mail para ${persona}`}
                srcDoc={htmlAviso(aviso)}
                sandbox=""
                className="h-[380px] w-full bg-blanco"
              />
            </div>
          ) : (
            <p className="rounded-[14px] bg-ui-suave p-4 text-pretty text-sm leading-relaxed text-ui-texto2">
              {persona} no tiene nada para este aviso hoy. Le llega solo cuando hay piezas o pendientes a su nombre
              {tipo === 'resumen' ? ' en la semana.' : ' que vencen pronto.'}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={enviar}
              disabled={!puedeEnviar || enviando}
              className="flex h-10 items-center gap-2 rounded-full bg-ui px-5 text-[13px] font-semibold text-blanco shadow-sm transition-all duration-200 hover:-translate-y-px hover:shadow-md hover:brightness-110 disabled:pointer-events-none disabled:opacity-50 [&_svg]:transition-transform hover:[&_svg]:translate-x-0.5"
            >
              <Send aria-hidden className="size-4" />
              {enviando ? 'Enviando…' : `Enviar ahora a ${persona}`}
            </button>
            {miembro && !emailValido(miembro.email) && (
              <span className="text-xs text-ui-texto2">Cargá el mail de {persona} para poder enviar.</span>
            )}
            <Resultado resultado={resultado} />
          </div>
        </section>

        <p className="flex gap-2.5 rounded-[14px] bg-plan-bg p-4 text-pretty text-[13px] leading-relaxed text-plan">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            El envío automático (lunes y todos los días a las 8:00) queda programado, pero arranca cuando conectemos la
            base: hoy el calendario no guarda y el servidor no ve estos mails. Mientras tanto podés mandarlos a mano desde acá.
          </span>
        </p>
        </>
        )}
      </div>
    </Modal>
  )
}

function Chips({
  etiqueta,
  opciones,
  valor,
  onCambiar,
}: {
  etiqueta: string
  opciones: { id: string; label: string }[]
  valor: string
  onCambiar: (v: string) => void
}) {
  return (
    <div role="radiogroup" aria-label={etiqueta} className="flex flex-wrap gap-1.5">
      {opciones.map((o) => {
        const activa = o.id === valor
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={activa}
            onClick={() => onCambiar(o.id)}
            className={cn(
              'h-8 rounded-full border px-3.5 text-[13px] transition-all duration-200',
              activa
                ? 'border-ui bg-ui font-semibold text-blanco'
                : 'border-ui-linea font-medium text-ui-texto2 hover:border-ui-texto2/50 hover:bg-ui-suave hover:text-ui-texto',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

function Resultado({ resultado }: { resultado: ResultadoAvisos | null }) {
  if (!resultado) return null
  if (resultado.errores.length)
    return (
      <span role="status" className="text-xs font-medium text-error">
        {resultado.errores.join(' · ')}
      </span>
    )
  return (
    <span role="status" className="flex items-center gap-1.5 text-xs font-semibold text-ok">
      <Check aria-hidden className="size-3.5" strokeWidth={3} />
      {resultado.simulado
        ? 'Listo (simulado: falta configurar el remitente de Microsoft)'
        : resultado.enviados === 1
          ? 'Mail enviado'
          : `${resultado.enviados} mails enviados`}
    </span>
  )
}
