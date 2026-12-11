import { createHash, randomBytes } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { microsoftViaSupabase, urlAutorizarSupabase } from '@/lib/login-supabase'
import { COOKIE_PKCE, destinoSeguro, loginConfigurado, opcionesCookie, tenantLogin } from '@/lib/sesion-firma'

export async function GET(req: NextRequest) {
  const directo = loginConfigurado()
  if (!directo && !(await microsoftViaSupabase())) {
    return NextResponse.redirect(new URL('/login?error=config', req.url))
  }

  const verifier = randomBytes(32).toString('base64url')
  const state = randomBytes(16).toString('base64url')
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  const next = destinoSeguro(req.nextUrl.searchParams.get('next'))
  const redirectUri = `${req.nextUrl.origin}/auth/callback`

  let destino: string
  if (directo) {
    const url = new URL(`https://login.microsoftonline.com/${tenantLogin()}/oauth2/v2.0/authorize`)
    url.search = new URLSearchParams({
      client_id: process.env.AZURE_CLIENT_ID!,
      response_type: 'code',
      redirect_uri: redirectUri,
      response_mode: 'query',
      scope: 'openid profile email',
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      prompt: 'select_account',
    }).toString()
    destino = url.toString()
  } else {
    destino = urlAutorizarSupabase(redirectUri, challenge)
  }

  const res = NextResponse.redirect(destino)
  res.cookies.set(
    COOKIE_PKCE,
    JSON.stringify({ verifier, state, next, via: directo ? 'azure' : 'supabase' }),
    opcionesCookie(600, '/auth'),
  )
  return res
}
