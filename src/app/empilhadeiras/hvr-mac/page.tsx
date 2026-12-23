'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowDownCircle, Package, Search, Tractor, X } from 'lucide-react';

import DynamicBanner from '@/components/admin/banners/DynamicBanner';
import ItemCard from '@/components/admin/items/ItemCard';
import ModalItem from '@/components/admin/items/ModalItem';
import { HVR_CATEGORIES, getHvrCategory, getMachinePath, isHvrMachine, normalizeText } from '@/lib/machines';
import { Empilhadeira } from '@/types';

const PAGE_SIZE = 8;

function HvrContent({ initialSearch }: { initialSearch: string }) {
  const [items, setItems] = useState<Empilhadeira[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [selectedItem, setSelectedItem] = useState<Empilhadeira | null>(null);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMachines() {
      try {
        const response = await fetch('/api/empilhadeiras?limit=1000', { signal: controller.signal });
        if (!response.ok) throw new Error('Erro ao buscar máquinas HVR');
        const data: Empilhadeira[] = await response.json();
        setItems(data.filter(isHvrMachine));
        setStatus('ready');
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setStatus('error');
      }
    }

    fetchMachines();
    return () => controller.abort();
  }, []);

  // Só mostra os filtros dos tipos que têm máquina cadastrada
  const categories = useMemo(() => {
    const available = new Set(items.map(item => getHvrCategory(item)?.id));
    return HVR_CATEGORIES.filter(category => available.has(category.id));
  }, [items]);

  const filteredItems = useMemo(() => {
    const search = normalizeText(searchTerm);
    return items.filter(item => {
      if (categoryId && getHvrCategory(item)?.id !== categoryId) return false;
      return [item.name, item.brand, item.model].some(field => normalizeText(field ?? '').includes(search));
    });
  }, [items, searchTerm, categoryId]);

  const isFiltering = !!searchTerm || !!categoryId;

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCategory = (id: string | null) => {
    setCategoryId(id);
    setVisibleCount(PAGE_SIZE);
  };

  const clearFilters = () => {
    handleSearch('');
    handleCategory(null);
  };

  const handleWhatsAppRedirect = (item: Empilhadeira) => {
    const phone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE!;
    const message = `Olá! Vi no site da Somos e gostaria de uma *cotação* para este equipamento:

🚜 *Modelo:* ${item.name}
🔗 *Link:* ${window.location.origin}${getMachinePath(item)}

Poderia me passar valores e disponibilidade?`;

    window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`, '_blank');
  };

  const chipStyle = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm font-bold border transition-colors ${active
      ? 'bg-slate-900 border-slate-900 text-white'
      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-900 hover:text-slate-900'
    }`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <DynamicBanner id="catalogo-topo" />

      <section className="bg-yellow-400 pt-14 pb-20">
        <div className="container mx-auto px-4 text-center text-slate-900">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-slate-900 text-yellow-400 rounded-full mb-5 text-xs font-bold uppercase tracking-wider">
            <Tractor size={16} />
            HVR Mac · Grupo KMR
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-balance">
            Máquinas para o Agro e Construção Civil
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-slate-800">
            Tratores, pás-carregadeiras, escavadeiras, retroescavadeiras, mini carregadeiras e mini escavadeiras
            pensadas para a realidade do agronegócio e da construção civil.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 -mt-10 z-10 relative">
        <div className="bg-white rounded-2xl shadow-lg p-4 max-w-2xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Buscar por tipo ou modelo..."
              aria-label="Buscar máquinas HVR Mac"
              className="w-full pl-12 pr-10 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-yellow-500 outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => handleSearch('')}
                aria-label="Limpar busca"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="flex-1 container mx-auto px-4 py-12">
        {status === 'loading' ? (
          <div className="flex flex-col items-center py-32">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-yellow-500 rounded-full animate-spin" />
            <span className="mt-4 text-slate-500">Carregando máquinas...</span>
          </div>
        ) : status === 'error' ? (
          <div className="bg-white rounded-3xl p-10 md:p-16 text-center border border-dashed border-slate-300">
            <Package size={48} className="mx-auto text-slate-300" />
            <h2 className="mt-6 text-xl font-bold">Não foi possível carregar as máquinas</h2>
            <button onClick={() => window.location.reload()} className="mt-4 text-[#005831] font-bold hover:underline">
              Tentar novamente
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 md:p-16 text-center border border-dashed border-slate-300">
            <Tractor size={48} className="mx-auto text-slate-300" />
            <h2 className="mt-6 text-xl font-bold">Catálogo HVR Mac em atualização</h2>
            <p className="text-slate-500 mt-2">Fale com a nossa equipe para consultar os modelos disponíveis.</p>
          </div>
        ) : (
          <>
            {categories.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2 mb-10">
                <button onClick={() => handleCategory(null)} aria-pressed={!categoryId} className={chipStyle(!categoryId)}>
                  Todas
                </button>
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => handleCategory(category.id)}
                    aria-pressed={categoryId === category.id}
                    className={chipStyle(categoryId === category.id)}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-4 mb-8">
              <h2 className="text-2xl font-bold text-slate-800">
                {searchTerm ? `Resultados: "${searchTerm}"` : 'Linha HVR Mac'}
              </h2>
              <span className="text-slate-600 font-medium bg-slate-200/60 px-3 py-1 rounded-full text-sm whitespace-nowrap">
                {filteredItems.length} {filteredItems.length === 1 ? 'máquina' : 'máquinas'}
              </span>
            </div>

            {filteredItems.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 md:p-16 text-center border border-dashed border-slate-300">
                <Package size={48} className="mx-auto text-slate-300" />
                <h3 className="mt-6 text-xl font-bold">Nenhuma máquina encontrada</h3>
                {isFiltering && (
                  <button onClick={clearFilters} className="mt-4 text-[#005831] font-bold hover:underline">
                    Limpar filtros
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
                {filteredItems.slice(0, visibleCount).map(item => (
                  <ItemCard
                    key={item.id}
                    empilhadeira={item}
                    onOpenModal={setSelectedItem}
                    onWhatsApp={handleWhatsAppRedirect}
                  />
                ))}
              </div>
            )}

            {filteredItems.length > visibleCount && (
              <div className="flex justify-center mt-16">
                <button
                  onClick={() => setVisibleCount(prev => prev + PAGE_SIZE)}
                  className="flex items-center gap-3 px-8 py-3 rounded-full border-2 border-slate-300 font-bold hover:border-slate-900 transition"
                >
                  Ver mais máquinas
                  <ArrowDownCircle size={20} />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {selectedItem && (
        <ModalItem empilhadeira={selectedItem} onClose={() => setSelectedItem(null)} onWhatsApp={handleWhatsAppRedirect} />
      )}

      <DynamicBanner id="catalogo-rodape" />
    </main>
  );
}

function HvrContentWithSearch() {
  const search = useSearchParams().get('q') ?? '';
  // A key reinicia a busca quando o link muda (ex.: clique em um banner)
  return <HvrContent key={search} initialSearch={search} />;
}

export default function HvrMacPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin" /></div>}>
      <HvrContentWithSearch />
    </Suspense>
  );
}
