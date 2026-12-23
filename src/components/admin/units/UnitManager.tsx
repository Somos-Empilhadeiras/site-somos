'use client';

import { useCallback, useEffect, useState } from 'react';
import { Clock, Edit, ExternalLink, MapPin, Phone, Plus, Trash2, User } from 'lucide-react';
import { adminFetch } from '@/lib/adminFetch';
import type { Unidade } from '@/types';
import UnitForm, { type UnitFormData } from './UnitForm';

const emptyUnit: UnitFormData = {
  slug: '', city: '', uf: '', type: 'Filial', status: 'Ativo', date: '', text: '', region: '',
  representant: '', role: '', address: '', operation: '', mail: '', phone: '', wpp: '',
  latitude: null, longitude: null, position: 0, is_active: true,
};

export default function UnitManager() {
  const [units, setUnits] = useState<Unidade[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<UnitFormData | null>(null);

  const fetchUnits = useCallback(async () => {
    try {
      const res = await adminFetch('/api/unidades?all=1', { cache: 'no-store' });
      if (!res.ok) throw new Error('Erro ao buscar unidades');
      setUnits(await res.json());
      setStatus('ready');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  const openForm = (unit: UnitFormData) => {
    setEditing(unit);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNew = () => {
    const lastPosition = Math.max(0, ...units.map(unit => unit.position));
    openForm({ ...emptyUnit, position: lastPosition + 1 });
  };

  const handleSubmit = async (data: UnitFormData) => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/unidades', {
        method: data.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setEditing(null);
        await fetchUnits();
      } else if (res.status !== 401) {
        alert((await res.json()).error);
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão. A unidade não foi salva.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (unit: Unidade) => {
    if (!confirm(`Excluir a unidade ${unit.city} - ${unit.uf} definitivamente? Para só tirar do site, edite e desmarque "Mostrar esta unidade no site".`)) return;
    try {
      const res = await adminFetch(`/api/unidades?id=${unit.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erro ao excluir unidade');
      if (editing?.id === unit.id) setEditing(null);
      await fetchUnits();
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir unidade.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="font-bold text-slate-700 flex items-center gap-2"><MapPin size={20} className="text-emerald-600" /> Unidades</h2>
        <button onClick={handleNew} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow-lg transition-colors">
          <Plus size={18} /> Nova Unidade
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6 items-start">
        {editing && (
          <div className="col-span-12 lg:col-span-6">
            {/* A key recria o formulário ao trocar de unidade */}
            <UnitForm key={editing.id ?? 'new'} initialData={editing} loading={saving} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
          </div>
        )}

        <div className={`col-span-12 grid grid-cols-1 gap-4 ${editing ? 'lg:col-span-6' : 'md:grid-cols-2 xl:grid-cols-3'}`}>
          {units.map(unit => (
            <div key={unit.id} className={`bg-white rounded-xl border p-5 shadow-sm flex flex-col ${editing?.id === unit.id ? 'ring-2 ring-emerald-500 border-transparent' : 'border-slate-200'}`}>
              <div className="flex justify-between items-start gap-3 mb-3">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight">{unit.city} - {unit.uf}</h3>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">{unit.type}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full whitespace-nowrap ${unit.is_active ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}`}>
                  {unit.is_active ? 'NO SITE' : 'OCULTA'}
                </span>
              </div>

              <ul className="space-y-2 text-xs text-slate-600 mb-4">
                <li className="flex gap-2"><User size={14} className="text-emerald-600 shrink-0" /> {unit.representant || 'Sem responsável'}</li>
                <li className="flex gap-2"><MapPin size={14} className="text-emerald-600 shrink-0" /> {unit.address || 'Sem endereço'}</li>
                <li className="flex gap-2"><Phone size={14} className="text-emerald-600 shrink-0" /> {unit.phone || 'Sem telefone'}</li>
                <li className="flex gap-2"><Clock size={14} className="text-emerald-600 shrink-0" /> {unit.operation || 'Sem horário'}</li>
              </ul>

              <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                {unit.is_active
                  ? <a href={`/unidades/${unit.slug}`} target="_blank" className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1"><ExternalLink size={14} /> Ver página</a>
                  : <span />}
                <div className="flex gap-1">
                  <button onClick={() => openForm(unit)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"><Edit size={16} /> Editar</button>
                  <button onClick={() => handleDelete(unit)} title="Excluir unidade" aria-label={`Excluir ${unit.city}`} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}

          {units.length === 0 && (
            <p className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
              {status === 'loading' ? 'Carregando unidades...' : status === 'error' ? 'Não foi possível carregar as unidades.' : 'Nenhuma unidade cadastrada.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
