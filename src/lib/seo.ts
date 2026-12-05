import type { Metadata } from 'next';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.growthoton.com').replace(/\/+$/, '');
export const SITE_NAME = 'Growthoton';

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function buildPageMetadata({
	title,
	description,
	path = '/',
	image = '/images/hero-homeowner.jpg',
	keywords = [],
	noindex = false,
}: {
	title: string;
	description: string;
	path?: string;
	image?: string;
	keywords?: string[];
	noindex?: boolean;
}): Metadata {
	const canonical = absoluteUrl(path);
	const ogImage = absoluteUrl(image);

	return {
		title,
		description,
		...(keywords.length > 0 ? { keywords } : {}),
		alternates: {
			canonical,
		},
		robots: noindex
			? { index: false, follow: false }
			: {
					index: true,
					follow: true,
					googleBot: {
						index: true,
						follow: true,
						'max-image-preview': 'large',
						'max-snippet': -1,
						'max-video-preview': -1,
					},
				},
		openGraph: {
			type: 'website',
			siteName: SITE_NAME,
			url: canonical,
			title,
			description,
			locale: 'en_IN',
			images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images: [ogImage],
		},
	};
}

export function organizationJsonLd() {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		'@id': `${SITE_URL}/#organization`,
		name: SITE_NAME,
		url: SITE_URL,
		logo: `${SITE_URL}/favicon.png`,
		description:
			'Growthoton is a local contractor marketplace and digital marketing platform connecting homeowners with verified builders, interior designers, and trade specialists across India.',
		areaServed: {
			'@type': 'Country',
			name: 'India',
		},
		contactPoint: {
			'@type': 'ContactPoint',
			contactType: 'customer support',
			email: 'hello@growthoton.com',
			availableLanguage: ['English', 'Hindi'],
		},
	};
}

export function websiteJsonLd() {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': `${SITE_URL}/#website`,
		name: SITE_NAME,
		url: SITE_URL,
		publisher: { '@id': `${SITE_URL}/#organization` },
		potentialAction: {
			'@type': 'SearchAction',
			target: {
				'@type': 'EntryPoint',
				urlTemplate: `${SITE_URL}/contractors?q={search_term_string}`,
			},
			'query-input': 'required name=search_term_string',
		},
	};
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: items.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: item.answer,
			},
		})),
	};
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, idx) => ({
			'@type': 'ListItem',
			position: idx + 1,
			name: item.name,
			item: absoluteUrl(item.path),
		})),
	};
}
