import type { Empilhadeira } from '@/types';

type MachineLike = Partial<Pick<Empilhadeira, 'name' | 'brand' | 'model' | 'engine' | 'voltage'>>;

// As máquinas da HVR Mac ficam na mesma tabela das empilhadeiras e são
// identificadas pela marca, que o admin preenche automaticamente.
export const HVR_BRAND = 'HVR MAC';
export const HVR_PATH = '/empilhadeiras/hvr-mac';

export function isHvrMachine(item: MachineLike): boolean {
  return /\bhvr\b/i.test(item.brand ?? '');
}

export function isElectricForklift(item: MachineLike): boolean {
  if (isHvrMachine(item)) return false;
  const engine = item.engine?.toLowerCase() ?? '';
  return engine.includes('elétric') || engine.includes('lítio') || Number(item.voltage) > 0;
}

export function isCombustionForklift(item: MachineLike): boolean {
  if (isHvrMachine(item)) return false;
  const engine = item.engine?.toLowerCase() ?? '';
  return engine.includes('combustão') || engine.includes('glp') || engine.includes('diesel');
}

// A ordem importa: os termos mais específicos vêm antes
// ("retroescavadeira" também contém "escavadeira").
export const HVR_CATEGORIES = [
  { id: 'retroescavadeira', label: 'Retroescavadeiras', singular: 'Retroescavadeira', terms: ['retroescavadeira', 'retro escavadeira'] },
  { id: 'mini-escavadeira', label: 'Mini escavadeiras', singular: 'Mini escavadeira', terms: ['mini escavadeira', 'miniescavadeira'] },
  { id: 'mini-carregadeira', label: 'Mini carregadeiras', singular: 'Mini carregadeira', terms: ['mini carregadeira', 'minicarregadeira', 'mini pa carregadeira'] },
  { id: 'escavadeira', label: 'Escavadeiras', singular: 'Escavadeira', terms: ['escavadeira'] },
  { id: 'pa-carregadeira', label: 'Pás-carregadeiras', singular: 'Pá-carregadeira', terms: ['carregadeira'] },
  { id: 'trator', label: 'Tratores', singular: 'Trator', terms: ['trator'] },
] as const;

export type HvrCategory = (typeof HVR_CATEGORIES)[number];

/** Minúsculas, sem acentos e com hífens tratados como espaço. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-\s]+/g, ' ')
    .trim();
}

/** Descobre o tipo da máquina pelo nome cadastrado (ex.: "Mini Escavadeira HV-18"). */
export function getHvrCategory(item: MachineLike): HvrCategory | undefined {
  const name = normalizeText(item.name ?? '');
  return HVR_CATEGORIES.find(category => category.terms.some(term => name.includes(term)));
}

/** Página do catálogo onde a máquina aparece, já com a busca preenchida. */
export function getMachinePath(item: MachineLike): string {
  const page = isHvrMachine(item)
    ? HVR_PATH
    : isElectricForklift(item)
      ? '/empilhadeiras/eletricas'
      : '/empilhadeiras/combustao';
  return `${page}?q=${encodeURIComponent(item.name ?? '')}`;
}
