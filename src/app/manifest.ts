import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'Growthoton — Local Contractors & Home Services',
		short_name: 'Growthoton',
		description:
			'Find verified local contractors, interior designers, renovation teams, electricians, and plumbers across India, or grow your trade business online.',
		start_url: '/',
		display: 'standalone',
		background_color: '#ffffff',
		theme_color: '#0a58ca',
		lang: 'en-IN',
		icons: [
			{
				src: '/favicon-192x192.png',
				sizes: '192x192',
				type: 'image/png',
				purpose: 'any',
			},
			{
				src: '/logo.png',
				sizes: '512x512',
				type: 'image/png',
				purpose: 'maskable',
			},
		],
	};
}
