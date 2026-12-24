import type { Metadata, Viewport } from 'next';
import {
  Noto_Serif,
  Noto_Serif_Bengali,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali'],
  weight: ['400', '700'],
  variable: '--font-noto-serif-bengali',
  display: 'swap',
  preload: true,
});

const notoSerif = Noto_Serif({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-noto-serif',
  display: 'swap',
  preload: true,
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
  preload: true,
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FDFDFD' },
    { media: '(prefers-color-scheme: dark)', color: '#050D1D' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: 'The Telecast — News • Analysis • Perspective',
    template: '%s | The Telecast',
  },
  description:
    'The Telecast — News • Analysis • Perspective. Independent bilingual journalism covering national, global, economy, technology, and culture in Bangla and English.',
  applicationName: 'The Telecast',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  ),
  openGraph: {
    type: 'website',
    siteName: 'The Telecast',
    title: 'The Telecast — News • Analysis • Perspective',
    description:
      'Independent bilingual journalism covering national, global, economy, technology, and culture in Bangla and English.',
    images: [
      {
        url: '/brand/logo-light.png',
        width: 640,
        height: 197,
        alt: 'The Telecast — News • Analysis • Perspective',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Telecast — News • Analysis • Perspective',
    description:
      'Independent bilingual journalism delivering news, analysis, and perspective.',
    images: ['/brand/logo-light.png'],
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme');
    if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${notoSerifBengali.variable} ${notoSerif.variable} ${plusJakartaSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[var(--tt-bg)] text-[var(--tt-text)] antialiased">
        {children}
      </body>
    </html>
  );
}
