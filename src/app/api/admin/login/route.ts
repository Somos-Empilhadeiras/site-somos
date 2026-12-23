import { NextResponse } from 'next/server';
import { createSession, verifyLogin } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (typeof body?.email !== 'string' || typeof body?.password !== 'string') {
      return NextResponse.json({ error: 'Informe e-mail e senha' }, { status: 400 });
    }

    const result = await verifyLogin(body.email, body.password);
    if (!result.ok) {
      return result.reason === 'locked'
        ? NextResponse.json({ error: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' }, { status: 429 })
        : NextResponse.json({ error: 'E-mail ou senha incorretos' }, { status: 401 });
    }

    await createSession(result.user.id);
    return NextResponse.json({ mustChangePassword: result.user.mustChangePassword });
  } catch (error) {
    console.error('Erro no login do admin:', error);
    return NextResponse.json({ error: 'Não foi possível entrar agora. Tente novamente.' }, { status: 500 });
  }
}
