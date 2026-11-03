import 'server-only'

type Envio = { para: string; asunto: string; html: string }
export type ResultadoEnvio = { ok: true; simulado: boolean } | { ok: false; error: string }

let token: { valor: string; vence: number } | null = null

export function graphConfigurado(): boolean {
  const { AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, MAIL_REMITENTE } = process.env
  return Boolean(AZURE_TENANT_ID && AZURE_CLIENT_ID && AZURE_CLIENT_SECRET && MAIL_REMITENTE)
}

async function obtenerToken(): Promise<string> {
  if (token && token.vence > Date.now() + 60_000) return token.valor
  const res = await fetch(`https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.AZURE_CLIENT_ID!,
      client_secret: process.env.AZURE_CLIENT_SECRET!,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials',
    }),
  })
  if (!res.ok) throw new Error(`No se pudo autenticar con Microsoft (${res.status})`)
  const json = (await res.json()) as { access_token: string; expires_in: number }
  token = { valor: json.access_token, vence: Date.now() + json.expires_in * 1000 }
  return token.valor
}

/** Envía por Microsoft Graph. Sin credenciales cargadas, simula el envío. */
export async function enviarMail({ para, asunto, html }: Envio): Promise<ResultadoEnvio> {
  if (!graphConfigurado()) return { ok: true, simulado: true }
  try {
    const res = await fetch(
      `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(process.env.MAIL_REMITENTE!)}/sendMail`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${await obtenerToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: {
            subject: asunto,
            body: { contentType: 'HTML', content: html },
            toRecipients: [{ emailAddress: { address: para } }],
          },
          saveToSentItems: false,
        }),
      },
    )
    if (!res.ok) return { ok: false, error: `Microsoft rechazó el envío (${res.status})` }
    return { ok: true, simulado: false }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Error desconocido' }
  }
}
