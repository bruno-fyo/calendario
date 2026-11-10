'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { personaPorEmail } from '@/lib/equipo'
import {
  COOKIE_SESION,
  DURACION_SESION_S,
  claveConfigurada,
  claveCorrecta,
  crearValorSesion,
  destinoSeguro,
  opcionesCookie,
} from '@/lib/sesion-firma'

export type EstadoIngreso = { error?: string }

export async function ingresarConClave(_prev: EstadoIngreso, form: FormData): Promise<EstadoIngreso> {
  if (!claveConfigurada()) return { error: 'El ingreso con contraseña no está habilitado.' }

  const persona = personaPorEmail(String(form.get('email') ?? ''))
  const clave = String(form.get('clave') ?? '')
  if (!persona) return { error: 'Elegí tu nombre de la lista.' }
  if (!clave) return { error: 'Escribí la contraseña.' }

  if (!claveCorrecta(clave, persona.editor)) {
    await new Promise((r) => setTimeout(r, 800))
    return { error: 'La contraseña no es correcta.' }
  }

  ;(await cookies()).set(COOKIE_SESION, crearValorSesion(persona.email), opcionesCookie(DURACION_SESION_S))
  redirect(destinoSeguro(String(form.get('next') ?? '')))
}
