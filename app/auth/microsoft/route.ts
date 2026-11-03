import { createHash, randomBytes } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { COOKIE_PKCE, destinoSeguro, loginConfigurado, opcionesCookie, tenantLogin } from '@/lib/sesion-firma'

export async function GET(req: NextRequest) {
  if (!loginConfigurado()) return NextResponse.redirect(new URL('/login?error=config', req.url))

  const verifier = randomBytes(32).toString('base64url')
  const state = randomBytes(16).toString('base64url')
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  const next = destinoSeguro(req.nextUrl.searchParams.get('next'))

  const url = new URL(`https://login.microsoftonline.com/${tenantLogin()}/oauth2/v2.0/authorize`)
  url.search = new URLSearchParams({
    client_id: process.env.AZURE_CLIENT_ID!,
    response_type: 'code',
    redirect_uri: `${req.nextUrl.origin}/auth/callback`,
    response_mode: 'query',
    scope: 'openid profile email',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString()

  const res = NextResponse.redirect(url)
  res.cookies.set(COOKIE_PKCE, JSON.stringify({ verifier, state, next }), opcionesCookie(600, '/auth'))
  return res
}
