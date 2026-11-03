import type { Rol } from './calendario'

export type Persona = { nombre: string; apellido: string; email: string; editor: boolean }

export type Usuario = { nombre: string; apellido: string; email: string; rol: Rol }

/** Equipo de Marketing. Editan Martina, Matías, Rocío y Victoria; el resto solo ve. */
export const EQUIPO_GRUPO: Persona[] = [
  { nombre: 'Bruno', apellido: 'Santandrea', email: 'bsantandrea@fyo.com', editor: false },
  { nombre: 'Joaquín', apellido: 'Montechiano', email: 'jmontechiano@fyo.com', editor: false },
  { nombre: 'Lucas', apellido: 'Montenegro', email: 'lmontenegro@fyo.com', editor: false },
  { nombre: 'Lucía', apellido: 'Ceccarelli', email: 'lceccarelli@amauta.ag', editor: false },
  { nombre: 'Mariel', apellido: 'Miraglia', email: 'mmiraglia@fyo.com', editor: false },
  { nombre: 'Martina', apellido: 'Raposo', email: 'mraposo@fyo.com', editor: true },
  { nombre: 'Matías', apellido: 'Redondo', email: 'mredondo@fyo.com', editor: true },
  { nombre: 'Micaela', apellido: 'Brescasin', email: 'mbrescasin@fyo.com', editor: false },
  { nombre: 'Rocío', apellido: 'Bergero', email: 'rbergero@fyo.com', editor: true },
  { nombre: 'Victoria', apellido: 'Iriarte', email: 'viriarte@amauta.ag', editor: true },
]

export function usuarioDe(p: Persona): Usuario {
  return { nombre: p.nombre, apellido: p.apellido, email: p.email, rol: p.editor ? 'editor' : 'lector' }
}

export function personaPorEmail(email: string | undefined | null): Persona | undefined {
  const e = email?.trim().toLowerCase()
  return e ? EQUIPO_GRUPO.find((p) => p.email === e) : undefined
}
