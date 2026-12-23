'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthCard, { authButtonStyle, authInputStyle, authLabelStyle } from './AuthCard';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        setLoading(false);
        return;
      }
      router.replace(data.mustChangePassword ? '/admin/trocar-senha' : '/admin');
      router.refresh();
    } catch {
      setError('Erro de conexão. Tente novamente.');
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Painel Administrativo" subtitle="Entre com seu e-mail e senha.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className={authLabelStyle}>E-mail</label>
          <input id="email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className={authInputStyle} />
        </div>
        <div>
          <label htmlFor="password" className={authLabelStyle}>Senha</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className={authInputStyle} />
        </div>
        {error && <p role="alert" className="text-sm font-medium text-red-700 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
        <button type="submit" disabled={loading} className={authButtonStyle}>{loading ? 'Entrando...' : 'Entrar'}</button>
      </form>
    </AuthCard>
  );
}
