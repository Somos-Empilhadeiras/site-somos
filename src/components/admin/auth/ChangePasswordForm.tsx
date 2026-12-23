'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PASSWORD_RULES, validateNewPassword } from '@/lib/password';
import AuthCard, { authButtonStyle, authInputStyle, authLabelStyle } from './AuthCard';

export default function ChangePasswordForm({ required }: { required: boolean }) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = validateNewPassword(newPassword);
    if (invalid) return setError(invalid);
    if (newPassword !== confirmation) return setError('A confirmação não é igual à nova senha.');

    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) {
        setError((await res.json()).error);
        setLoading(false);
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Erro de conexão. Tente novamente.');
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title={required ? 'Crie sua nova senha' : 'Trocar senha'}
      subtitle={required ? 'Você entrou com uma senha provisória. Defina uma nova para acessar o painel.' : 'Os outros dispositivos conectados serão desconectados.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="current" className={authLabelStyle}>Senha atual</label>
          <input id="current" type="password" autoComplete="current-password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className={authInputStyle} />
        </div>
        <div>
          <label htmlFor="new" className={authLabelStyle}>Nova senha</label>
          <input id="new" type="password" autoComplete="new-password" required aria-describedby="rules" value={newPassword} onChange={e => setNewPassword(e.target.value)} className={authInputStyle} />
          <p id="rules" className="text-xs text-slate-500 mt-1.5">{PASSWORD_RULES}</p>
        </div>
        <div>
          <label htmlFor="confirmation" className={authLabelStyle}>Confirme a nova senha</label>
          <input id="confirmation" type="password" autoComplete="new-password" required value={confirmation} onChange={e => setConfirmation(e.target.value)} className={authInputStyle} />
        </div>
        {error && <p role="alert" className="text-sm font-medium text-red-700 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
        <button type="submit" disabled={loading} className={authButtonStyle}>{loading ? 'Salvando...' : 'Salvar nova senha'}</button>
        {!required && <Link href="/admin" className="block text-center text-sm font-bold text-slate-600 hover:text-slate-900">Cancelar</Link>}
      </form>
    </AuthCard>
  );
}
