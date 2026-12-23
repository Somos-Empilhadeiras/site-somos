import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import UnitDetails from '@/components/units/UnitDetails';
import { getActiveUnit } from '@/lib/units';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const unit = await getActiveUnit((await params).slug);
  return unit
    ? { title: `Unidade ${unit.city} - ${unit.uf} | Somos Empilhadeiras`, description: unit.text ?? undefined }
    : {};
}

export default async function UnitPage({ params }: Props) {
  const unit = await getActiveUnit((await params).slug);
  if (!unit) notFound();
  return <UnitDetails unit={unit} />;
}
