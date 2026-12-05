import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			{
				userAgent: '*',
				allow: '/',
				disallow: ['/admin', '/login', '/api/'],
			},
			// Explicitly welcome AI Answer & Generative Search engines (AEO / GEO)
			{
				userAgent: [
					'Google-Extended',
					'OAI-SearchBot',
					'GPTBot',
					'ChatGPT-User',
					'PerplexityBot',
					'ClaudeBot',
					'Applebot-Extended',
				],
				allow: '/',
				disallow: ['/admin', '/login', '/api/'],
			},
		],
		sitemap: `${SITE_URL}/sitemap.xml`,
		host: SITE_URL,
	};
}
