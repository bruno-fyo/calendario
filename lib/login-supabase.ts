import 'server-only'

function base(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return url && key ? { url, key } : null
}

/** Microsoft vía Supabase Auth: se activa solo cuando el proveedor Azure está habilitado en ese Supabase. */
export async function microsoftViaSupabase(): Promise<boolean> {
  const b = base()
  if (!b) return false
  try {
    const res = await fetch(`${b.url}/auth/v1/settings`, {
      headers: { apikey: b.key },
      next: { revalidate: 300 },
    })
    if (!res.ok) return false
    const s = (await res.json()) as { external?: { azure?: boolean } }
    return s.external?.azure === true
  } catch {
    return false
  }
}

export function urlAutorizarSupabase(redirectTo: string, challenge: string): string {
  const b = base()!
  const url = new URL(`${b.url}/auth/v1/authorize`)
  url.search = new URLSearchParams({
    provider: 'azure',
    redirect_to: redirectTo,
    scopes: 'email openid profile',
    code_challenge: challenge,
    code_challenge_method: 's256',
  }).toString()
  return url.toString()
}

/** Canje servidor-a-servidor del código PKCE; devuelve el email que validó Supabase. */
export async function emailDesdeCodigoSupabase(code: string, verifier: string): Promise<string | null> {
  const b = base()
  if (!b) return null
  const res = await fetch(`${b.url}/auth/v1/token?grant_type=pkce`, {
    method: 'POST',
    headers: { apikey: b.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
    cache: 'no-store',
  })
  if (!res.ok) return null
  const { user } = (await res.json()) as { user?: { email?: string } }
  return user?.email ?? null
}
