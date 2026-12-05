import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
	const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://growthoton.com';

	const staticRoutes = ['', '/contractors', '/quote', '/register', '/marketing', '/privacy', '/terms'].map((route) => ({
		url: `${siteUrl}${route}`,
		lastModified: new Date(),
		changeFrequency: 'weekly' as const,
		priority: route === '' ? 1.0 : 0.8,
	}));

	return staticRoutes;
}
