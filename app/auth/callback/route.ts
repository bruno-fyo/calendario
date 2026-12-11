import { NextResponse, type NextRequest } from 'next/server'
import { personaPorEmail } from '@/lib/equipo'
import { emailDesdeCodigoSupabase } from '@/lib/login-supabase'
import {
  COOKIE_PKCE,
  COOKIE_SESION,
  crearValorSesion,
  destinoSeguro,
  DURACION_SESION_S,
  loginConfigurado,
  opcionesCookie,
  tenantLogin,
} from '@/lib/sesion-firma'

type Claims = { aud?: string; exp?: number; email?: string; preferred_username?: string; upn?: string }

function aLogin(req: NextRequest, error: string) {
  const res = NextResponse.redirect(new URL(`/login?error=${error}`, req.url))
  res.cookies.set(COOKIE_PKCE, '', opcionesCookie(0, '/auth'))
  return res
}

function conSesion(req: NextRequest, email: string, next: string) {
  const salida = NextResponse.redirect(new URL(destinoSeguro(next), req.url))
  salida.cookies.set(COOKIE_SESION, crearValorSesion(email), opcionesCookie(DURACION_SESION_S))
  salida.cookies.set(COOKIE_PKCE, '', opcionesCookie(0, '/auth'))
  return salida
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams
  if (q.get('error')) return aLogin(req, 'cancelado')

  let guardado: { verifier: string; state: string; next: string; via?: 'azure' | 'supabase' }
  try {
    guardado = JSON.parse(req.cookies.get(COOKIE_PKCE)?.value ?? '')
  } catch {
    return aLogin(req, 'vencido')
  }
  const code = q.get('code')
  if (!code) return aLogin(req, 'vencido')

  // Supabase maneja su propio state con Microsoft; el verifier PKCE de la cookie ata el flujo a este navegador.
  if (guardado.via === 'supabase') {
    const email = await emailDesdeCodigoSupabase(code, guardado.verifier)
    if (!email) return aLogin(req, 'microsoft')
    const persona = personaPorEmail(email)
    if (!persona) return aLogin(req, 'no-equipo')
    return conSesion(req, persona.email, guardado.next)
  }

  if (!loginConfigurado()) return aLogin(req, 'config')
  if (q.get('state') !== guardado.state) return aLogin(req, 'vencido')

  const res = await fetch(`https://login.microsoftonline.com/${tenantLogin()}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.AZURE_CLIENT_ID!,
      client_secret: process.env.AZURE_CLIENT_SECRET!,
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${req.nextUrl.origin}/auth/callback`,
      code_verifier: guardado.verifier,
      scope: 'openid profile email',
    }),
  })
  if (!res.ok) return aLogin(req, 'microsoft')

  // El id_token llega directo de Microsoft por el canal servidor-a-servidor (con el secreto), no del navegador.
  const { id_token } = (await res.json()) as { id_token?: string }
  let claims: Claims
  try {
    claims = JSON.parse(Buffer.from(id_token!.split('.')[1], 'base64url').toString())
  } catch {
    return aLogin(req, 'microsoft')
  }
  if (claims.aud !== process.env.AZURE_CLIENT_ID || !claims.exp || claims.exp * 1000 < Date.now()) {
    return aLogin(req, 'microsoft')
  }

  const persona = personaPorEmail(claims.email) ?? personaPorEmail(claims.preferred_username) ?? personaPorEmail(claims.upn)
  if (!persona) return aLogin(req, 'no-equipo')
  return conSesion(req, persona.email, guardado.next)
}
