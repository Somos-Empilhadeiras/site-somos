'use client';

import { useEffect, useState } from 'react';
import type { Unidade } from '@/types';

/** Unidades ativas, na ordem definida no admin. Vazio enquanto carrega. */
export function useUnits(): Unidade[] {
  const [units, setUnits] = useState<Unidade[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/unidades', { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error('Erro ao buscar unidades');
        return res.json();
      })
      .then(setUnits)
      .catch(err => {
        if (!controller.signal.aborted) console.error(err);
      });
    return () => controller.abort();
  }, []);

  return units;
}
