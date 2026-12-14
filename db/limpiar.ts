import { config as loadEnv } from 'dotenv';
import path from 'node:path';

async function main(): Promise<void> {
  const envPath = path.resolve(process.cwd(), '.env.local');
  const envResult = loadEnv({ path: envPath, quiet: true });
  if (envResult.error) {
    throw new Error(`No se pudo cargar ${envPath}. Crea el archivo a partir de .env.local.example.`);
  }

  const { reiniciarMonitor } = await import('../src/lib/sync');
  const resultado = await reiniciarMonitor();
  console.log(
    `Notas eliminadas: ${resultado.eliminadas}. Resúmenes eliminados: ${resultado.resumenesEliminados}. Encontradas: ${resultado.encontradas}. Nuevas: ${resultado.nuevas}. Alertas: ${resultado.alertasEnviadas}.`
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
