import type { MetadataRoute } from 'next';
import { SITE_URL, absoluteUrl } from '@/lib/seo';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const now = new Date();

	const staticRoutes: MetadataRoute.Sitemap = [
		{
			url: `${SITE_URL}/`,
			lastModified: now,
			changeFrequency: 'daily',
			priority: 1.0,
			images: [absoluteUrl('/images/hero-homeowner.jpg')],
		},
		{
			url: `${SITE_URL}/contractors`,
			lastModified: now,
			changeFrequency: 'daily',
			priority: 0.95,
			images: [absoluteUrl('/images/hero-contractors.jpg')],
		},
		{
			url: `${SITE_URL}/services`,
			lastModified: now,
			changeFrequency: 'weekly',
			priority: 0.9,
			images: [absoluteUrl('/images/hero-contractors.jpg')],
		},
		{
			url: `${SITE_URL}/marketing`,
			lastModified: now,
			changeFrequency: 'weekly',
			priority: 0.85,
			images: [absoluteUrl('/images/digital-marketing.jpg')],
		},
		{ url: `${SITE_URL}/quote`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
		{ url: `${SITE_URL}/register`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
		{ url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
		{ url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
		{ url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
	];

	try {
		await ensureDatabaseSeeded();
		const res = await query<{ id: string; slug: string; cover_image: string; updated_at: Date }>(
			'SELECT id, slug, cover_image, updated_at FROM contractors WHERE published = TRUE ORDER BY updated_at DESC LIMIT 500',
		);

		const contractorRoutes: MetadataRoute.Sitemap = res.rows.map((c) => ({
			url: `${SITE_URL}/contractors/${c.slug || c.id}`,
			lastModified: c.updated_at ? new Date(c.updated_at) : now,
			changeFrequency: 'weekly',
			priority: 0.85,
			...(c.cover_image ? { images: [absoluteUrl(c.cover_image)] } : {}),
		}));

		return [...staticRoutes, ...contractorRoutes];
	} catch {
		return staticRoutes;
	}
}
