import type { Metadata } from 'next';
import './marketing-knitwear.css';
import { MarketingKnitwear } from '@/components/marketing-knitwear';
import { MARKETING_SERVICES } from '@/lib/marketplace-meta';
import { SITE_URL, breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Digital Marketing for Contractors & Trade Businesses',
	description:
		'Meta Ads, Google Ads, Local SEO, Google Business Profile optimization, and websites built to generate local project leads for contractors and interior studios in India.',
	path: '/marketing',
	image: '/images/digital-marketing.jpg',
	keywords: [
		'digital marketing for contractors India',
		'meta ads for interior designers',
		'google ads for construction company',
		'local SEO for contractors',
		'contractor lead generation India',
	],
});

export default async function MarketingPage({
	searchParams,
}: {
	searchParams: Promise<{ service?: string }>;
}) {
	const resolved = await searchParams;
	const defaultService = resolved?.service || '';
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Digital Marketing', path: '/marketing' },
	]);
	const serviceSchema = {
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: 'Digital Marketing for Contractors & Trade Businesses',
		provider: { '@id': `${SITE_URL}/#organization` },
		areaServed: { '@type': 'Country', name: 'India' },
		hasOfferCatalog: {
			'@type': 'OfferCatalog',
			name: 'Contractor Marketing Services',
			itemListElement: MARKETING_SERVICES.map((s) => ({
				'@type': 'Offer',
				itemOffered: { '@type': 'Service', name: s.title, description: s.description },
			})),
		},
	};

	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
			<MarketingKnitwear defaultService={defaultService} />
		</>
	);
}
