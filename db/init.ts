import { createClient } from '@libsql/client';
import { config as loadEnv } from 'dotenv';
import { readFileSync } from 'node:fs';
import path from 'node:path';

function loadLocalEnv(): void {
  const envPath = path.resolve(process.cwd(), '.env.local');
  const envResult = loadEnv({ path: envPath, quiet: true });

  if (envResult.error) {
    throw new Error(
      `No se pudo cargar ${envPath}. Crea el archivo a partir de .env.local.example.`
    );
  }
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name} en .env.local.`);
  }
  return value;
}

function sqlStatements(schema: string): string[] {
  const withoutComments = schema
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  return withoutComments
    .split(';')
    .map((statement) => statement.trim())
    .filter((statement) =>
      /^create\s+(table|index)\s+if\s+not\s+exists\b/i.test(statement)
    );
}

async function main(): Promise<void> {
  loadLocalEnv();
  const url = requireEnv('TURSO_DATABASE_URL');
  const authToken = requireEnv('TURSO_AUTH_TOKEN');
  const schemaPath = path.resolve(process.cwd(), 'db/schema.sql');
  const statements = sqlStatements(readFileSync(schemaPath, 'utf8'));

  if (statements.length === 0) {
    throw new Error(`No hay sentencias CREATE en ${schemaPath}.`);
  }

  const client = createClient({ url, authToken });

  try {
    for (const statement of statements) {
      await client.execute(statement);
    }

    const tables = await client.execute(
      "select name from sqlite_master where type = 'table' and name in ('noticias', 'resumenes_ejecutivos') order by name"
    );
    const created = tables.rows.map((row) => String(row.name));

    if (created.length !== 2) {
      throw new Error(
        `La conexión funcionó, pero faltan tablas. Encontradas: ${created.join(', ') || 'ninguna'}.`
      );
    }

    console.log(`Conexión a Turso correcta. Tablas creadas: ${created.join(', ')}.`);
  } finally {
    client.close();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
});
