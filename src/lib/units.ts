import { cache } from 'react';
import sql from '@/lib/postgres';
import type { Unidade } from '@/types';

// Módulo exclusivo do servidor: não importar em componentes 'use client'.

const COLUMNS = [
  'id', 'slug', 'city', 'uf', 'type', 'status', 'date', 'text', 'region', 'representant', 'role',
  'address', 'operation', 'mail', 'phone', 'wpp', 'latitude', 'longitude', 'position', 'is_active',
];

export async function listUnits({ includeInactive = false } = {}): Promise<Unidade[]> {
  return sql<Unidade[]>`
    SELECT ${sql(COLUMNS)} FROM unidades
    ${includeInactive ? sql`` : sql`WHERE is_active`}
    ORDER BY position, city
  `;
}

export const getActiveUnit = cache(async (slug: string): Promise<Unidade | undefined> => {
  const [unit] = await sql<Unidade[]>`SELECT ${sql(COLUMNS)} FROM unidades WHERE slug = ${slug} AND is_active`;
  return unit;
});

const optionalText = (value: unknown) => (typeof value === 'string' && value.trim()) || null;

const optionalNumber = (value: unknown) =>
  value === null || value === undefined || value === '' ? null : Number(value);

const slugify = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Valida e normaliza o que vem do formulário do admin. */
export function parseUnit(body: Record<string, unknown>) {
  const city = optionalText(body.city);
  const uf = optionalText(body.uf)?.toUpperCase();
  if (!city) return { error: 'Informe a cidade' } as const;
  if (!uf || !/^[A-Z]{2}$/.test(uf)) return { error: 'Selecione o estado' } as const;

  const slug = slugify(optionalText(body.slug) ?? `${city} ${uf}`);
  if (!slug) return { error: 'Endereço da página inválido' } as const;

  const latitude = optionalNumber(body.latitude);
  const longitude = optionalNumber(body.longitude);
  const outOfRange = (value: number | null, max: number) => value !== null && !(Math.abs(value) <= max);
  if ((latitude === null) !== (longitude === null) || outOfRange(latitude, 90) || outOfRange(longitude, 180)) {
    return { error: 'Coordenadas inválidas' } as const;
  }

  const wpp = optionalText(body.wpp)?.replace(/\D/g, '') || null;
  if (wpp && (wpp.length < 12 || wpp.length > 13)) {
    return { error: 'WhatsApp inválido: use 55 + DDD + número' } as const;
  }

  return {
    data: {
      slug,
      city,
      uf,
      type: optionalText(body.type) ?? 'Filial',
      status: optionalText(body.status) ?? 'Ativo',
      date: optionalText(body.date),
      text: optionalText(body.text),
      region: optionalText(body.region),
      representant: optionalText(body.representant),
      role: optionalText(body.role),
      address: optionalText(body.address),
      operation: optionalText(body.operation),
      mail: optionalText(body.mail),
      phone: optionalText(body.phone),
      wpp,
      latitude,
      longitude,
      position: Math.trunc(Number(body.position)) || 0,
      is_active: body.is_active !== false,
    },
  } as const;
}
