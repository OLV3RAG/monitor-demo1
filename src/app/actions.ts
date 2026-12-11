'use server';

import { runSync } from '@/lib/sync';

export async function sincronizarMonitor(): Promise<{
  nuevas: number;
  alertasEnviadas: number;
}> {
  const result = await runSync();
  return {
    nuevas: result.nuevas,
    alertasEnviadas: result.alertasEnviadas,
  };
}
