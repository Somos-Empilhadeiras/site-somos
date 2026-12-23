'use client';

import { useState } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from 'react-simple-maps';
import {
  MapPin,
  ArrowRight,
  Building2,
  Users,
  Truck,
  Phone,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { GEO_URL } from '@/lib/constants';
import { useUnits } from '@/lib/useUnits';

export default function HomeUnitsSection() {
  const units = useUnits();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const activeUnit = units.find((unit) => unit.slug === activeSlug) ?? units[0];

  return (
    <section
      id="unidades"
      className="py-24 bg-slate-50 border-t border-slate-200"
    >
      <div className="container mx-auto px-4 space-y-16">
        {/* CABEÇALHO */}
        <header className="max-w-4xl">
          <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full border border-slate-200 text-xs font-bold uppercase tracking-widest text-slate-600">
            <Building2 size={14} />
            Presença Nacional
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight">
            Presença nacional com{' '}
            <span className="text-[#005831]">
              suporte operacional integrado
            </span>
          </h2>

          <p className="mt-4 text-slate-600 text-lg max-w-3xl">
            Estrutura distribuída estrategicamente para garantir agilidade,
            proximidade e continuidade operacional em todo o território
            atendido.
          </p>
        </header>

        {/* INDICADORES */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Bases físicas', value: units.length || '–', icon: Building2 },
            { label: 'Estados atendidos', value: new Set(units.map((unit) => unit.uf)).size || '–', icon: Truck },
            { label: 'Suporte técnico', value: 'Suporte de Pós Venda', icon: ShieldCheck },
            { label: 'Equipe dedicada', value: 'Especializada', icon: Users },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-2"
            >
              <item.icon className="text-[#005831]" size={22} />
              <p className="text-xl font-bold text-slate-900">{item.value}</p>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        {/* MAPA + CARD */}
        <div className="grid lg:grid-cols-12 gap-10 items-stretch">
          {/* MAPA */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <ComposableMap
              projection="geoMercator"
              projectionConfig={{ scale: 900, center: [-52, -14] }}
              className="w-full h-[560px]"
            >
              <Geographies geography={GEO_URL}>
                {({ geographies }) =>
                  geographies.map((geo) => {
                    const stateUnit = units.find(
                      (unit) => unit.uf === geo.properties.sigla
                    );
                    const isUnit = !!stateUnit;
                    const isActive =
                      isUnit && geo.properties.sigla === activeUnit?.uf;

                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        onMouseEnter={() =>
                          // Com mais de uma unidade no estado, mantém a que já está selecionada
                          stateUnit &&
                          !isActive &&
                          setActiveSlug(stateUnit.slug)
                        }
                        style={{
                          default: {
                            fill: isUnit
                              ? isActive
                                ? '#ecfdf5'
                                : '#f8fafc'
                              : '#f1f5f9',
                            stroke: '#cbd5e1',
                            strokeWidth: isActive ? 1.5 : 0.8,
                            outline: 'none',
                          },
                          hover: {
                            fill: isUnit ? '#d1fae5' : '#f1f5f9',
                            stroke: '#005831',
                            strokeWidth: 1.5,
                            cursor: isUnit ? 'pointer' : 'default',
                          },
                          pressed: {
                            fill: '#bbf7d0',
                          },
                        }}
                      />
                    );
                  })
                }
              </Geographies>

              {units.map(({ slug, city, latitude, longitude }) => {
                if (latitude === null || longitude === null) return null;
                const isActive = slug === activeUnit?.slug;
                return (
                  <Marker key={slug} coordinates={[longitude, latitude]}>
                    <g
                      onMouseEnter={() => setActiveSlug(slug)}
                      className="cursor-pointer"
                    >
                      {isActive && (
                        <circle
                          r="14"
                          fill="#005831"
                          opacity="0.15"
                        />
                      )}
                      <circle
                        r={isActive ? 5 : 4}
                        fill="#005831"
                        stroke="#fff"
                        strokeWidth={1.5}
                      />
                    </g>
                    <text
                      y={-12}
                      textAnchor="middle"
                      className="text-[10px] font-bold fill-slate-700 uppercase tracking-wider"
                    >
                      {city}
                    </text>
                  </Marker>
                );
              })}
            </ComposableMap>
          </div>

          {/* CARD LATERAL */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl shadow-lg flex flex-col">
            <div className="p-6 border-b border-slate-100">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Unidade selecionada
              </p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {activeUnit?.city}
              </h3>
              <span className="inline-flex items-center gap-2 mt-3 text-xs font-bold text-[#005831]">
                <span className="w-2 h-2 rounded-full bg-[#005831]" />
                {activeUnit?.status}
              </span>
            </div>

            <div className="p-6 space-y-6 flex-1">
              <InfoItem
                icon={Building2}
                label="Perfil"
                value={activeUnit?.type}
              />
              <InfoItem
                icon={MapPin}
                label="Endereço"
                value={activeUnit?.address}
              />
              <InfoItem
                icon={Users}
                label="Gestão"
                value={activeUnit?.representant}
              />
              <InfoItem
                icon={Clock}
                label="Horário"
                value={activeUnit?.operation}
              />
            </div>

            <div className="p-6 border-t border-slate-100 space-y-3">
              {activeUnit?.wpp && <a
                href={`https://wa.me/${activeUnit.wpp}`}
                target="_blank"
                className="w-full bg-[#25D366] hover:bg-[#1da851] text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2"
              >
                <Phone size={18} />
                Falar com a unidade
              </a>}

              {activeUnit && <Link
                href={`/unidades/${activeUnit.slug}`}
                className="w-full flex items-center justify-center gap-2 border border-slate-200 py-3 rounded-lg font-bold text-slate-600 hover:text-[#005831] hover:border-[#005831]"
              >
                Ver ficha técnica
                <ArrowRight size={16} />
              </Link>}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex gap-4">
      <Icon className="text-slate-400 mt-1" size={18} />
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
          {label}
        </p>
        <p className="text-slate-800 font-medium leading-snug">
          {value}
        </p>
      </div>
    </div>
  );
}
