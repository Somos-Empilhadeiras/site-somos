import { NextResponse } from 'next/server';
import { denyIfNotAdmin } from '@/lib/auth';
import sql from '@/lib/postgres';
import { listUnits, parseUnit } from '@/lib/units';

export const dynamic = 'force-dynamic';

function errorResponse(error: unknown, message: string) {
  if ((error as { code?: string }).code === '23505') {
    return NextResponse.json({ error: 'Já existe uma unidade com este endereço de página' }, { status: 409 });
  }
  console.error(message, error);
  return NextResponse.json({ error: message }, { status: 500 });
}

// --- GET: unidades ativas (público) ou todas, com ?all=1 (admin) ---
export async function GET(req: Request) {
  const includeInactive = new URL(req.url).searchParams.get('all') === '1';
  if (includeInactive) {
    const denied = await denyIfNotAdmin();
    if (denied) return denied;
  }

  try {
    return NextResponse.json(await listUnits({ includeInactive }));
  } catch (error) {
    return errorResponse(error, 'Erro ao buscar unidades');
  }
}

export async function POST(req: Request) {
  const denied = await denyIfNotAdmin();
  if (denied) return denied;

  try {
    const { data, error } = parseUnit(await req.json());
    if (error) return NextResponse.json({ error }, { status: 400 });

    const [unit] = await sql`INSERT INTO unidades ${sql(data)} RETURNING *`;
    return NextResponse.json(unit, { status: 201 });
  } catch (error) {
    return errorResponse(error, 'Erro ao cadastrar unidade');
  }
}

export async function PUT(req: Request) {
  const denied = await denyIfNotAdmin();
  if (denied) return denied;

  try {
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });

    const { data, error } = parseUnit(body);
    if (error) return NextResponse.json({ error }, { status: 400 });

    const [unit] = await sql`
      UPDATE unidades SET ${sql({ ...data, updated_at: new Date() })}
      WHERE id = ${body.id}
      RETURNING *
    `;
    if (!unit) return NextResponse.json({ error: 'Unidade não encontrada' }, { status: 404 });
    return NextResponse.json(unit);
  } catch (error) {
    return errorResponse(error, 'Erro ao atualizar unidade');
  }
}

export async function DELETE(req: Request) {
  const denied = await denyIfNotAdmin();
  if (denied) return denied;

  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });

    await sql`DELETE FROM unidades WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error, 'Erro ao excluir unidade');
  }
}
