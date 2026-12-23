'use client';

import { useState } from 'react';
import { Save, X } from 'lucide-react';
import type { Unidade } from '@/types';

export type UnitFormData = Omit<Unidade, 'id'> & { id?: string };

const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

interface Props {
  initialData: UnitFormData;
  loading: boolean;
  onSubmit: (data: UnitFormData) => void;
  onCancel: () => void;
}

const labelStyle = 'block text-[10px] font-bold text-slate-500 uppercase mb-1';
const inputStyle = 'border border-slate-300 p-2 rounded text-sm bg-white w-full';
const blockStyle = 'bg-slate-50 p-3 rounded-lg border border-slate-200 grid grid-cols-2 gap-3';
const blockTitleStyle = 'col-span-2 text-xs font-black text-emerald-700 uppercase border-b border-emerald-100 pb-1';

export default function UnitForm({ initialData, loading, onSubmit, onCancel }: Props) {
  const [data, setData] = useState(initialData);
  const [coords, setCoords] = useState(
    initialData.latitude !== null && initialData.longitude !== null ? `${initialData.latitude}, ${initialData.longitude}` : ''
  );
  const [coordsError, setCoordsError] = useState('');

  const field = (name: keyof UnitFormData, label: string, options: { placeholder?: string; wide?: boolean; type?: string; required?: boolean } = {}) => (
    <div className={options.wide ? 'col-span-2' : 'col-span-2 sm:col-span-1'}>
      <label htmlFor={`unit-${name}`} className={labelStyle}>{label}</label>
      <input
        id={`unit-${name}`}
        type={options.type ?? 'text'}
        required={options.required}
        placeholder={options.placeholder}
        className={inputStyle}
        value={String(data[name] ?? '')}
        onChange={e => setData({ ...data, [name]: e.target.value })}
      />
    </div>
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let latitude: number | null = null;
    let longitude: number | null = null;

    if (coords.trim()) {
      const match = coords.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (!match) {
        setCoordsError('Use o formato do Google Maps, ex.: -16.679, -49.255');
        return;
      }
      latitude = Number(match[1]);
      longitude = Number(match[2]);
    }

    setCoordsError('');
    onSubmit({ ...data, latitude, longitude });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-xl border border-slate-200 border-t-4 border-t-emerald-500">
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-bold text-lg text-slate-800">{data.id ? 'Editar Unidade' : 'Nova Unidade'}</h2>
        <button type="button" onClick={onCancel} aria-label="Fechar" className="p-1 hover:bg-slate-100 rounded-full"><X size={20} /></button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={blockStyle}>
          <span className={blockTitleStyle}>Unidade</span>
          {field('city', 'Cidade', { required: true, placeholder: 'Ex: Goiânia' })}
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="unit-uf" className={labelStyle}>Estado</label>
            <select id="unit-uf" required className={inputStyle} value={data.uf} onChange={e => setData({ ...data, uf: e.target.value })}>
              <option value="">Selecione...</option>
              {UFS.map(uf => <option key={uf} value={uf}>{uf}</option>)}
            </select>
          </div>
          {field('type', 'Perfil', { placeholder: 'Ex: Matriz, Filial, Base de Apoio' })}
          {field('status', 'Situação', { placeholder: 'Ex: Ativo' })}
          {field('date', 'Atuando desde', { placeholder: 'Ex: 2025' })}
          {field('region', 'Abrangência', { placeholder: 'Ex: Oeste da BA' })}
          <div className="col-span-2">
            <label htmlFor="unit-text" className={labelStyle}>Descrição</label>
            <textarea id="unit-text" rows={3} className={inputStyle} value={data.text ?? ''} onChange={e => setData({ ...data, text: e.target.value })} />
          </div>
        </div>

        <div className={blockStyle}>
          <span className={blockTitleStyle}>Responsável e contato</span>
          {field('representant', 'Responsável')}
          {field('role', 'Cargo', { placeholder: 'Ex: Gerente Regional' })}
          {field('phone', 'Telefone (como aparece no site)', { placeholder: '(62) 9 9999-9999' })}
          {field('wpp', 'WhatsApp (55 + DDD + número)', { placeholder: '5562999999999' })}
          {field('mail', 'E-mail', { type: 'email', wide: true })}
          {field('operation', 'Horário de atendimento', { placeholder: 'Ex: Seg a Sex, 07h às 17h', wide: true })}
        </div>

        <div className={blockStyle}>
          <span className={blockTitleStyle}>Localização</span>
          {field('address', 'Endereço completo', { wide: true })}
          <div className="col-span-2">
            <label htmlFor="unit-coords" className={labelStyle}>Coordenadas no mapa</label>
            <input id="unit-coords" className={inputStyle} placeholder="-16.679, -49.255" value={coords} onChange={e => setCoords(e.target.value)} />
            {coordsError
              ? <p role="alert" className="text-xs font-medium text-red-700 mt-1">{coordsError}</p>
              : <p className="text-xs text-slate-500 mt-1">No Google Maps, clique com o botão direito no local e copie os números. Sem isso, a unidade não ganha um marcador no mapa.</p>}
          </div>
        </div>

        <div className={blockStyle}>
          <span className={blockTitleStyle}>Exibição no site</span>
          {field('slug', 'Endereço da página (/unidades/...)', { placeholder: 'Gerado pela cidade' })}
          {field('position', 'Ordem na lista', { type: 'number' })}
          <label className="col-span-2 flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" className="w-4 h-4 accent-emerald-600" checked={data.is_active} onChange={e => setData({ ...data, is_active: e.target.checked })} />
            Mostrar esta unidade no site
          </label>
        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-100">
          <button type="button" onClick={onCancel} className="flex-1 py-3 rounded-lg text-slate-600 font-bold hover:bg-slate-100 transition-colors">Cancelar</button>
          <button type="submit" disabled={loading} className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white py-3 rounded-lg font-bold flex justify-center items-center gap-2 transition-colors">
            {loading ? 'Salvando...' : <><Save size={18} /> Salvar Unidade</>}
          </button>
        </div>
      </form>
    </div>
  );
}
