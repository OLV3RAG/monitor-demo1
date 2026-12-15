import { ALERTAS_PRIORITARIAS, POSITIVAS } from '../config/monitor.config';

export type NivelAviso = 'critico' | 'medio' | 'informativo';

export interface AvisoTelegram {
  titulo: string;
  fuente: string;
  extracto: string;
  resumen: string;
  url: string;
  sentimiento: string;
  es_alerta: boolean;
}

const NIVELES: Record<NivelAviso, string> = {
  critico: '🔴 NIVEL CRÍTICO',
  medio: '🟡 NIVEL MEDIO / SEGUIMIENTO',
  informativo: '🟢 NIVEL INFORMATIVO / POSITIVO',
};

let avisoEmitido = false;

function sinAcentos(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function escaparHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function clasificarNivel(noticia: AvisoTelegram): NivelAviso {
  const texto = sinAcentos(
    `${noticia.titulo}\n${noticia.extracto}\n${noticia.fuente}\n${noticia.resumen}`
  );
  const temaSensible = ALERTAS_PRIORITARIAS.some((termino) => texto.includes(sinAcentos(termino)));
  if (noticia.es_alerta || temaSensible) {
    return 'critico';
  }

  const contenidoPropio = noticia.fuente.includes('Contenido propio');
  const tonoPositivo =
    noticia.sentimiento === 'positivo' ||
    POSITIVAS.some((termino) => texto.includes(sinAcentos(termino)));
  if (noticia.sentimiento !== 'negativo' && (contenidoPropio || tonoPositivo)) {
    return 'informativo';
  }

  return 'medio';
}

function mensajeTelegram(noticia: AvisoTelegram): string {
  const nivel = NIVELES[clasificarNivel(noticia)];
  const resumen = noticia.resumen.trim() || noticia.extracto.trim() || 'Sin resumen.';
  return [
    `<b>${escaparHtml(nivel)}</b>`,
    '',
    `<b>Titular:</b> ${escaparHtml(noticia.titulo)}`,
    `<b>Fuente:</b> ${escaparHtml(noticia.fuente)}`,
    `<b>Resumen:</b> ${escaparHtml(resumen)}`,
    `<b>Enlace:</b> ${escaparHtml(noticia.url)}`,
  ].join('\n');
}

export async function enviarAlertaTelegram(noticia: AvisoTelegram): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    if (!avisoEmitido) {
      console.warn('Telegram no configurado: se omite el envío de avisos.');
      avisoEmitido = true;
    }
    return false;
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: mensajeTelegram(noticia),
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error(`Telegram respondió ${response.status}: ${detail.slice(0, 300)}`);
    return false;
  }

  return true;
}
