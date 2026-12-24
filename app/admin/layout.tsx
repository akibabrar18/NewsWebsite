import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Admin | The Telecast',
    template: '%s | Admin — The Telecast',
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
