import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'HVR Mac - Linha Amarela | Somos Empilhadeiras',
  description: 'Tratores, pás-carregadeiras, escavadeiras, retroescavadeiras e mini máquinas HVR Mac para o agro e a construção civil.',
};

export default function HvrMacLayout({ children }: { children: React.ReactNode }) {
  return children;
}
