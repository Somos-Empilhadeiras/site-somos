import { NextResponse } from 'next/server';
import { changePassword, createSession, getCurrentAdmin, verifyLogin } from '@/lib/auth';
import { validateNewPassword } from '@/lib/password';

export async function POST(req: Request) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return NextResponse.json({ error: 'Faça login para continuar' }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (typeof body?.currentPassword !== 'string' || typeof body?.newPassword !== 'string') {
      return NextResponse.json({ error: 'Informe a senha atual e a nova' }, { status: 400 });
    }

    const invalid = validateNewPassword(body.newPassword);
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });
    if (body.newPassword === body.currentPassword) {
      return NextResponse.json({ error: 'A nova senha precisa ser diferente da atual' }, { status: 400 });
    }

    const check = await verifyLogin(admin.email, body.currentPassword);
    if (!check.ok) {
      return check.reason === 'locked'
        ? NextResponse.json({ error: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' }, { status: 429 })
        : NextResponse.json({ error: 'Senha atual incorreta' }, { status: 400 });
    }

    await changePassword(admin.id, body.newPassword);
    await createSession(admin.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao trocar senha:', error);
    return NextResponse.json({ error: 'Não foi possível trocar a senha. Tente novamente.' }, { status: 500 });
  }
}
