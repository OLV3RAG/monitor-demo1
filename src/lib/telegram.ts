export interface AlertaTelegram {
  titulo: string;
  fuente: string;
  motivo_alerta: string | null;
  url: string;
}

let avisoEmitido = false;

export async function enviarAlertaTelegram(noticia: AlertaTelegram): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    if (!avisoEmitido) {
      console.warn('Telegram no configurado: se omite el envío de alertas.');
      avisoEmitido = true;
    }
    return false;
  }

  const text = [
    'Alerta de reputación',
    '',
    noticia.titulo,
    `Medio: ${noticia.fuente}`,
    `Motivo: ${noticia.motivo_alerta || 'Sin detalle'}`,
    noticia.url,
  ].join('\n');

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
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
