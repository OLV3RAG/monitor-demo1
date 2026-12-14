import type { Metadata } from 'next';
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { PROFILE_CONFIG } from '../config/monitor.config';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-plus-jakarta',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-ibm-plex-mono',
});

export const metadata: Metadata = {
  title: PROFILE_CONFIG.titulo,
  description:
    'Plataforma ejecutiva de monitoreo de reputación política y análisis mediático en tiempo real con semáforo de sentimiento IA, alertas críticas y reportes ejecutivos.',
  openGraph: {
    title: PROFILE_CONFIG.titulo,
    description:
      'Radar de reputación mediática en tiempo real con alertas críticas, resumen ejecutivo IA y distribución por categoría.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

const themeInitScript = `(function(){try{if(localStorage.getItem('monitor-politico-theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${plusJakarta.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-[#F8FAFC] font-sans text-slate-900 antialiased dark:bg-[#09090B] dark:text-zinc-100">
        {children}
      </body>
    </html>
  );
}
