import type { Metadata } from 'next';
import {
  Noto_Serif,
  Noto_Serif_Bengali,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-serif-bengali',
  display: 'swap',
});

const notoSerif = Noto_Serif({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'দৈনিক বাংলা ক্রনিকল | The Bangla Chronicle',
    template: '%s | দৈনিক বাংলা ক্রনিকল',
  },
  description:
    'সত্য, নিরপেক্ষ ও আধুনিক দ্বিভাষিক সংবাদ পোর্টাল — Independent Bilingual Online Newspaper in Bangla & English from Dhaka, Bangladesh.',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  ),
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
      lang="bn"
      suppressHydrationWarning
      className={`${notoSerifBengali.variable} ${notoSerif.variable} ${plusJakartaSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[#faf9f6] text-[#141414] antialiased dark:bg-[#0f1115] dark:text-[#f3f4f6]">
        {children}
      </body>
    </html>
  );
}
