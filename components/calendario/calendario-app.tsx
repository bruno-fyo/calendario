'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  esEmpresa,
  esPestana,
  mesDeHoy,
  mesesFiscales,
  type Empresa,
  type Pestana,
  type Rol,
} from '@/lib/calendario'
import { Barra } from './barra'
import { Cabecera } from './cabecera'
import { Pie } from './pie'
import { PestanaTitulo } from './pestana-titulo'
import { SelectorRol } from './selector-rol'

const CLAVE_EMPRESA = 'calendario:empresa'
const CLAVE_ROL = 'calendario:rol'

export function CalendarioApp() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const meses = useMemo(() => mesesFiscales(), [])
  const mesActual = useMemo(() => mesDeHoy(), [])
  const mesPorDefecto = meses.includes(mesActual) ? mesActual : meses[0]

  const paramPestana = searchParams.get('tab')
  const paramMes = searchParams.get('mes')
  const paramEmpresa = searchParams.get('emp')

  const pestana: Pestana = esPestana(paramPestana) ? paramPestana : 'resumen'
  const mes = paramMes && meses.includes(paramMes) ? paramMes : mesPorDefecto

  const [empresaGuardada, setEmpresaGuardada] = useState<Empresa>('todas')
  const empresa: Empresa = esEmpresa(paramEmpresa) ? paramEmpresa : empresaGuardada
  const [rol, setRol] = useState<Rol>('editor')

  useEffect(() => {
    const e = localStorage.getItem(CLAVE_EMPRESA)
    if (esEmpresa(e)) setEmpresaGuardada(e)
    const r = localStorage.getItem(CLAVE_ROL)
    if (r === 'editor' || r === 'lector') setRol(r)
  }, [])

  const actualizarUrl = useCallback(
    (cambios: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString())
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

  const cambiarRol = useCallback((r: Rol) => {
    setRol(r)
    localStorage.setItem(CLAVE_ROL, r)
  }, [])

  return (
    <div data-emp={empresa} className="flex min-h-dvh flex-col bg-ui-fondo font-sans text-ui-texto">
      <SelectorRol rol={rol} onCambiar={cambiarRol} />
      <Cabecera
        empresa={empresa}
        meses={meses}
        mes={mes}
        mesActual={mesActual}
        onCambiarMes={(m) => actualizarUrl({ mes: m })}
      />
      <Barra
        pestana={pestana}
        empresa={empresa}
        rol={rol}
        onCambiarPestana={(p) => actualizarUrl({ tab: p })}
        onCambiarEmpresa={cambiarEmpresa}
      />
      <main className="flex-1" role="tabpanel">
        <PestanaTitulo pestana={pestana} mes={mes} empresa={empresa} />
      </main>
      <Pie empresa={empresa} />
    </div>
  )
}
