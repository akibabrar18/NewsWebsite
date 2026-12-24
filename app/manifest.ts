import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'The Telecast — News • Analysis • Perspective',
    short_name: 'The Telecast',
    description:
      'The Telecast: Independent bilingual journalism delivering news, analysis, and perspective in Bangla and English.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FDFDFD',
    theme_color: '#050D1D',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
