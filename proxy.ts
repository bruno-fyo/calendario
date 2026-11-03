import { NextResponse, type NextRequest } from 'next/server'
import { personaPorEmail } from '@/lib/equipo'
import { COOKIE_SESION, leerValorSesion, modoPrueba } from '@/lib/sesion-firma'

const PUBLICAS = ['/login', '/auth/', '/api/avisos']

export default async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  if (modoPrueba() || PUBLICAS.some((p) => pathname === p || pathname.startsWith(p))) return NextResponse.next()

  const sesion = leerValorSesion(req.cookies.get(COOKIE_SESION)?.value)
  if (sesion && personaPorEmail(sesion.email)) return NextResponse.next()

  const login = new URL('/login', req.url)
  if (pathname !== '/' || search) login.searchParams.set('next', pathname + search)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|woff2?)$).*)'],
}
