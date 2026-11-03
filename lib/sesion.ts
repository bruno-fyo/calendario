import 'server-only'
import { cookies } from 'next/headers'
import { personaPorEmail, usuarioDe, type Usuario } from './equipo'
import { COOKIE_SESION, leerValorSesion, modoPrueba } from './sesion-firma'

export async function usuarioActual(): Promise<Usuario | null> {
  const s = leerValorSesion((await cookies()).get(COOKIE_SESION)?.value)
  const p = personaPorEmail(s?.email)
  return p ? usuarioDe(p) : null
}

/** Para server actions que modifican o envían: exige un editor con sesión (salvo en el modo de prueba). */
export async function exigirEditor(): Promise<void> {
  if (modoPrueba()) return
  const u = await usuarioActual()
  if (u?.rol !== 'editor') throw new Error('Solo los editores pueden hacer esto')
}
