import type { Metadata, Viewport } from 'next';
import { Forum, Libre_Caslon_Text, Libre_Franklin } from 'next/font/google';
import Link from 'next/link';
import { GoogleAnalytics } from '@next/third-parties/google';
import { Folio } from '@/components/Folio';
import { Footer } from '@/components/Footer';
import { Logo } from '@/components/Logo';
import { SITE_URL } from '@/lib/result';
import './globals.css';

const forum = Forum({ subsets: ['latin'], weight: '400', variable: '--font-forum' });
const caslon = Libre_Caslon_Text({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-caslon',
});
const franklin = Libre_Franklin({ subsets: ['latin'], variable: '--font-franklin' });

const title = 'Idelmer: the daily word';
const description =
  'One word a day. One letter is on the house, and squares with the same pattern hide the same letter. Can you guess it?';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s | Idelmer' },
  description,
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon/favicon.ico', type: 'image/x-icon' },
      { url: '/favicon/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
    ],
    apple: '/favicon/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'Idelmer',
    title,
    description,
    images: [{ url: '/images/social.png', width: 1200, height: 630, alt: 'Idelmer, the daily word' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${forum.variable} ${caslon.variable} ${franklin.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <header className="mx-auto w-full max-w-6xl px-5 pt-5 sm:px-8 sm:pt-8">
          <Link href="/" className="mx-auto block w-fit [--tile:32px] sm:[--tile:46px]">
            <Logo />
          </Link>
          <div className="mt-4 sm:mt-6">
            <Folio />
          </div>
        </header>
        <main className="grow">{children}</main>
        <Footer />
        <GoogleAnalytics gaId="G-7BZLT100ZJ" />
      </body>
    </html>
  );
}
