import { createHash, randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import sql from '@/lib/postgres';

// Módulo exclusivo do servidor: não importar em componentes 'use client'.

const SESSION_COOKIE = 'admin_session';
const SESSION_HOURS = 8;
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const BCRYPT_ROUNDS = 12;

// Comparado quando o e-mail não existe, para a resposta levar o mesmo tempo
const DUMMY_HASH = bcrypt.hashSync(randomBytes(16).toString('hex'), BCRYPT_ROUNDS);

export interface AdminUser {
  id: string;
  email: string;
  mustChangePassword: boolean;
}

type LoginResult = { ok: true; user: AdminUser } | { ok: false; reason: 'invalid' | 'locked' };

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export async function verifyLogin(email: string, password: string): Promise<LoginResult> {
  const [user] = await sql`
    SELECT id, email, password_hash, must_change_password,
           coalesce(locked_until > now(), false) AS locked
    FROM admin_users
    WHERE email = ${email.trim().toLowerCase()}
  `;

  if (user?.locked) return { ok: false, reason: 'locked' };

  const matches = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user) return { ok: false, reason: 'invalid' };

  if (!matches) {
    // Ao atingir o limite, bloqueia por um tempo e zera a contagem
    await sql`
      UPDATE admin_users
      SET locked_until = CASE
            WHEN failed_attempts + 1 >= ${MAX_ATTEMPTS}::int THEN now() + make_interval(mins => ${LOCK_MINUTES}::int)
            ELSE locked_until
          END,
          failed_attempts = CASE WHEN failed_attempts + 1 >= ${MAX_ATTEMPTS}::int THEN 0 ELSE failed_attempts + 1 END
      WHERE id = ${user.id}
    `;
    return { ok: false, reason: 'invalid' };
  }

  await sql`UPDATE admin_users SET failed_attempts = 0, locked_until = NULL WHERE id = ${user.id}`;
  return {
    ok: true,
    user: { id: user.id, email: user.email, mustChangePassword: user.must_change_password },
  };
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('hex');

  await sql`DELETE FROM admin_sessions WHERE expires_at < now()`;
  await sql`
    INSERT INTO admin_sessions (token_hash, user_id, expires_at)
    VALUES (${hashToken(token)}, ${userId}, now() + make_interval(hours => ${SESSION_HOURS}::int))
  `;

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  store.delete(SESSION_COOKIE);
  if (token) await sql`DELETE FROM admin_sessions WHERE token_hash = ${hashToken(token)}`;
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const [user] = await sql`
    SELECT u.id, u.email, u.must_change_password
    FROM admin_sessions s
    JOIN admin_users u ON u.id = s.user_id
    WHERE s.token_hash = ${hashToken(token)} AND s.expires_at > now()
  `;
  return user ? { id: user.id, email: user.email, mustChangePassword: user.must_change_password } : null;
}

/**
 * Trava das rotas de escrita. Retorna a resposta de erro quando não há login
 * válido, ou null quando a requisição pode continuar.
 */
export async function denyIfNotAdmin(): Promise<NextResponse | null> {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return NextResponse.json({ error: 'Faça login para continuar' }, { status: 401 });
    if (admin.mustChangePassword) {
      return NextResponse.json({ error: 'Troque a senha provisória para continuar' }, { status: 403 });
    }
    return null;
  } catch (error) {
    console.error('Erro ao validar sessão:', error);
    return NextResponse.json({ error: 'Erro ao validar o login' }, { status: 500 });
  }
}

/** Troca a senha e encerra todas as sessões do usuário. */
export async function changePassword(userId: string, newPassword: string) {
  const hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await sql.begin(async tx => {
    await tx`
      UPDATE admin_users
      SET password_hash = ${hash}, must_change_password = false, updated_at = now()
      WHERE id = ${userId}
    `;
    await tx`DELETE FROM admin_sessions WHERE user_id = ${userId}`;
  });
}
