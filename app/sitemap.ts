import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kissanmandi-tawny.vercel.app';
  const currentDate = new Date().toISOString();

  const routes = [
    '',
    '/marketplace',
    '/about',
    '/terms',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: currentDate,
    changeFrequency: route === '/marketplace' ? 'hourly' : 'weekly',
    priority: route === '' ? 1.0 : route === '/marketplace' ? 0.9 : 0.7,
  }));
}
