'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  esEmpresa,
  esPestana,
  mesesFiscales,
  type Empresa,
  type Pestana,
  type Rol,
} from '@/lib/calendario'
import type { Eje, EmpresaId, Pendiente, Pieza } from '@/lib/piezas'
import { piezaNueva } from '@/lib/ficha'
import type { TemaAlternativo } from '@/lib/contenidos'
import type { EstadoInicial } from '@/lib/estado-tipos'
import { useGuardadoAutomatico } from './use-guardado-automatico'
import { EstadoGuardado } from './estado-guardado'
import { ContenidosMes } from './contenidos/contenidos-mes'
import { Barra } from './barra'
import { FichaPieza } from './pieza/ficha-pieza'
import { FormularioPieza } from './pieza/formulario-pieza'
import { ResumenMes } from './resumen/resumen-mes'
import { RedesMes } from './redes/redes-mes'
import { PrensaMes } from './prensa/prensa-mes'
import { MailingMes } from './mailing/mailing-mes'
import type { Evento } from '@/lib/mailing'
import type { ConfigAvisos, Miembro } from '@/lib/avisos'
import { PanelAvisos } from './avisos/panel-avisos'

// Pausado hasta configurar el remitente de Microsoft; poner en true para volver a mostrar "Avisos".
const AVISOS_HABILITADOS = false
import { CargarMes } from './carga/cargar-mes'
import { Cabecera } from './cabecera'
import { Pie } from './pie'
import { PestanaTitulo } from './pestana-titulo'
import { BarraUsuario } from './selector-rol'
import { EQUIPO_GRUPO, personaPorEmail, usuarioDe, type Usuario } from '@/lib/equipo'

const CLAVE_EMPRESA = 'calendario:empresa'
const CLAVE_PERSONA = 'calendario:persona'

const EJE_DE_PESTANA: Record<Pestana, Eje> = {
  resumen: 'rrss',
  contenidos: 'contenidos',
  redes: 'rrss',
  prensa: 'prensa',
  mailing: 'mailing',
}

type Abierta =
  | { modo: 'ficha'; id: string }
  | { modo: 'form'; pieza: Pieza; nueva: boolean; volverA?: string }
  | null

type PropsApp = {
  hoy: string
  mesActual: string
  usuario: Usuario | null
  modoPrueba: boolean
  inicial: EstadoInicial
}

export function CalendarioApp({ hoy, mesActual, usuario, modoPrueba, inicial }: PropsApp) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const meses = useMemo(() => mesesFiscales(), [])
  const mesPorDefecto = meses.includes(mesActual) ? mesActual : meses[0]

  const paramPestana = searchParams.get('tab')
  const paramEmpresa = searchParams.get('emp')

  const pestana: Pestana = esPestana(paramPestana) ? paramPestana : 'resumen'
  const [mes, setMes] = useState(mesPorDefecto)

  const [empresaGuardada, setEmpresaGuardada] = useState<Empresa>('todas')
  const empresa: Empresa = esEmpresa(paramEmpresa) ? paramEmpresa : empresaGuardada
  const [emailPrueba, setEmailPrueba] = useState(EQUIPO_GRUPO.find((p) => p.editor)!.email)
  const yo: Usuario =
    !modoPrueba && usuario ? usuario : usuarioDe(personaPorEmail(emailPrueba) ?? EQUIPO_GRUPO[0])
  const rol: Rol = yo.rol
  const [pendientes, setPendientes] = useState<Pendiente[]>(inicial.estado.pendientes)
  const [piezas, setPiezas] = useState<Pieza[]>(inicial.estado.piezas)
  const [temasAlternativos, setTemasAlternativos] = useState<TemaAlternativo[]>(inicial.estado.temasAlternativos)
  const [eventos, setEventos] = useState<Evento[]>(inicial.estado.eventos)
  const [abierta, setAbierta] = useState<Abierta>(null)
  const [equipo, setEquipo] = useState<Miembro[]>(inicial.estado.equipo)
  const [configAvisos, setConfigAvisos] = useState<ConfigAvisos>(inicial.estado.config)
  const guardado = useGuardadoAutomatico(
    inicial,
    rol === 'editor',
    useMemo(
      () => ({ piezas, pendientes, temasAlternativos, eventos, equipo, config: configAvisos }),
      [piezas, pendientes, temasAlternativos, eventos, equipo, configAvisos],
    ),
  )
  const [avisosAbierto, setAvisosAbierto] = useState(false)
  const [cargaAbierta, setCargaAbierta] = useState(false)
  const datosAvisos = useMemo(() => ({ piezas, pendientes }), [piezas, pendientes])
  const piezaAbierta = abierta?.modo === 'ficha' ? piezas.find((p) => p.id === abierta.id) : undefined

  const abrirFicha = useCallback((p: Pieza) => setAbierta({ modo: 'ficha', id: p.id }), [])

  const agregar = useCallback(() => {
    const emp = empresa === 'amauta' ? 'amauta' : 'fyo'
    setAbierta({ modo: 'form', pieza: piezaNueva(emp, EJE_DE_PESTANA[pestana], mes), nueva: true })
  }, [empresa, pestana, mes])

  const nuevoMail = useCallback((p: Pieza) => setAbierta({ modo: 'form', pieza: p, nueva: true }), [])

  function guardar(p: Pieza) {
    setPiezas((lista) => (lista.some((x) => x.id === p.id) ? lista.map((x) => (x.id === p.id ? p : x)) : [...lista, p]))
    setAbierta({ modo: 'ficha', id: p.id })
  }

  function cargarMes(emp: EmpresaId, mesCarga: string, nuevas: Pieza[]) {
    setPiezas((lista) => [
      ...lista.filter((x) => !(x.empresa === emp && x.mes === mesCarga && x.eje === 'rrss')),
      ...nuevas,
    ])
    setCargaAbierta(false)
    setMes(mesCarga)
    actualizarUrl({ tab: 'redes', emp })
  }

  function actualizar(p: Pieza) {
    setPiezas((lista) => lista.map((x) => (x.id === p.id ? p : x)))
  }

  function eliminar(id: string) {
    setPiezas((lista) => lista.filter((x) => x.id !== id))
    setAbierta(null)
  }

  function seCae(p: Pieza) {
    const nota = `Se cayó; se reemplaza por otra pieza del mismo mes.`
    setPiezas((lista) =>
      lista.map((x) =>
        x.id === p.id
          ? { ...x, estado: 'Descartado', observaciones: [x.observaciones, nota].filter(Boolean).join(' ') }
          : x,
      ),
    )
    const reemplazo: Pieza = {
      ...piezaNueva(p.empresa, 'contenidos', p.mes),
      tipo: p.tipo,
      vertical: p.vertical,
      plan_id: p.plan_id,
      prioridad: p.prioridad,
      observaciones: `Reemplaza a "${p.tema ?? p.tipo}".`,
    }
    setAbierta({ modo: 'form', pieza: reemplazo, nueva: true })
  }

  useEffect(() => {
    const e = localStorage.getItem(CLAVE_EMPRESA)
    if (esEmpresa(e)) setEmpresaGuardada(e)
    const guardado = localStorage.getItem(CLAVE_PERSONA)
    if (personaPorEmail(guardado)) setEmailPrueba(guardado!)
  }, [])

  const actualizarUrl = useCallback(
    (cambios: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString())
      params.delete('mes')
      for (const [k, v] of Object.entries(cambios)) params.set(k, v)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  const cambiarEmpresa = useCallback(
    (e: Empresa) => {
      setEmpresaGuardada(e)
      localStorage.setItem(CLAVE_EMPRESA, e)
      actualizarUrl({ emp: e })
    },
    [actualizarUrl],
  )

  const irAPestana = useCallback(
    (p: Pestana) => {
      actualizarUrl({ tab: p })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [actualizarUrl],
  )

  const cambiarPersona = useCallback((email: string) => {
    setEmailPrueba(email)
    localStorage.setItem(CLAVE_PERSONA, email)
  }, [])

  return (
    <div data-emp={empresa} className="flex min-h-dvh flex-col bg-ui-fondo font-sans text-ui-texto">
      <BarraUsuario usuario={yo} modoPrueba={modoPrueba} onCambiarPersona={cambiarPersona} />
      <Cabecera
        empresa={empresa}
        meses={meses}
        mes={mes}
        mesActual={mesActual}
        onCambiarMes={setMes}
      />
      <Barra
        pestana={pestana}
        empresa={empresa}
        rol={rol}
        onCambiarPestana={irAPestana}
        onCambiarEmpresa={cambiarEmpresa}
        onAgregar={agregar}
        onAvisos={AVISOS_HABILITADOS ? () => setAvisosAbierto(true) : undefined}
        onCargarMes={() => setCargaAbierta(true)}
      />
      <main className="flex-1" role="tabpanel">
        {pestana === 'resumen' ? (
          <ResumenMes
            todas={piezas}
            onAbrir={abrirFicha}
            mes={mes}
            empresa={empresa}
            hoy={hoy}
            rol={rol}
            pendientes={pendientes}
            onCambiarPendientes={setPendientes}
            onIrA={irAPestana}
          />
      ) : pestana === 'contenidos' ? (
        <ContenidosMes
          todas={piezas}
          mes={mes}
          mesHoy={mesActual}
          empresa={empresa}
          rol={rol}
          temasAlternativos={temasAlternativos}
          onCambiarTemas={setTemasAlternativos}
          onAbrir={abrirFicha}
          onActualizar={actualizar}
        />
      ) : pestana === 'redes' ? (
        <RedesMes key={empresa} todas={piezas} mes={mes} empresa={empresa} hoy={hoy} onAbrir={abrirFicha} />
      ) : pestana === 'prensa' ? (
        <PrensaMes
          key={empresa}
          todas={piezas}
          mes={mes}
          empresa={empresa}
          hoy={hoy}
          rol={rol}
          onAbrir={abrirFicha}
          onAgregar={agregar}
        />
      ) : pestana === 'mailing' ? (
        <MailingMes
          todas={piezas}
          mes={mes}
          empresa={empresa}
          rol={rol}
          eventos={eventos}
          onCambiarEventos={setEventos}
          onAbrir={abrirFicha}
          onNuevoMail={nuevoMail}
        />
      ) : (
        <PestanaTitulo pestana={pestana} mes={mes} empresa={empresa} />
      )}
      </main>
      <Pie empresa={empresa} />
      {guardado.visible && <EstadoGuardado estado={guardado.estado} detalle={guardado.detalle} />}

      {cargaAbierta && rol === 'editor' && (
        <CargarMes
          piezas={piezas}
          empresaInicial={empresa === 'amauta' ? 'amauta' : 'fyo'}
          mesInicial={mes}
          onConfirmar={cargarMes}
          onCerrar={() => setCargaAbierta(false)}
        />
      )}

      {AVISOS_HABILITADOS && avisosAbierto && (
        <PanelAvisos
          empresa={empresa === 'amauta' ? 'amauta' : 'fyo'}
          hoy={hoy}
          datos={datosAvisos}
          equipo={equipo}
          config={configAvisos}
          onCambiarEquipo={setEquipo}
          onCambiarConfig={setConfigAvisos}
          onCerrar={() => setAvisosAbierto(false)}
        />
      )}

      {piezaAbierta && (
        <FichaPieza
          key={piezaAbierta.id}
          pieza={piezaAbierta}
          todas={piezas}
          rol={rol}
          onCerrar={() => setAbierta(null)}
          onEditar={() =>
            setAbierta({ modo: 'form', pieza: piezaAbierta, nueva: false, volverA: piezaAbierta.id })
          }
          onEliminar={() => eliminar(piezaAbierta.id)}
          onSeCae={() => seCae(piezaAbierta)}
  onPublicar={() => actualizar({ ...piezaAbierta, estado: 'Publicado' })}
        />
      )}
      {abierta?.modo === 'form' && (
        <FormularioPieza
          key={abierta.pieza.id}
          inicial={abierta.pieza}
          nueva={abierta.nueva}
          eventos={eventos.map((e) => e.nombre)}
          onCancelar={() => setAbierta(abierta.volverA ? { modo: 'ficha', id: abierta.volverA } : null)}
          onGuardar={guardar}
        />
      )}
    </div>
  )
}
