import type { Metadata, Viewport } from 'next';
import { Black_Ops_One, JetBrains_Mono, Roboto_Slab } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { RegisterSW } from '@/components/RegisterSW';

const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });
const bodyFont = Roboto_Slab({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-roboto-slab',
  display: 'swap',
});
const displayFont = Black_Ops_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-black-ops-one',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Krikbuzz Live — AI Cricket Match Centre',
  description:
    'Live cricket scores with AI commentary, next-over predictions, moderated fan chat, grounded Ask-the-Match and offline scorecards.',
  applicationName: 'Krikbuzz Live',
  manifest: '/manifest.json',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Krikbuzz Live' },
  openGraph: {
    title: 'Krikbuzz Live',
    description: 'Real-time AI cricket match centre: live balls, AI commentary, predictions and fan chat.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#F7F4EB',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="midnight" className={`${bodyFont.variable} ${displayFont.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh font-sans antialiased">
        <AppShell>{children}</AppShell>
        <RegisterSW />
      </body>
    </html>
  );
}
