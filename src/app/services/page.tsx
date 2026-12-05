import type { Metadata } from 'next';
import './services.css';
import { ServicesDirectory } from '@/components/services-directory';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Home & Construction Services Directory',
	description:
		'Explore all 10 home and construction trade categories on Growthoton: civil construction, interior design, renovation, electrical, plumbing, painting, architecture, HVAC, waterproofing, and maintenance.',
	path: '/services',
	image: '/images/hero-contractors.jpg',
	keywords: [
		'construction services India',
		'interior design services',
		'home renovation categories',
		'electrical and plumbing contractors',
		'waterproofing contractors',
	],
});

export default function ServicesPage() {
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Services', path: '/services' },
	]);

	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<ServicesDirectory />
		</>
	);
}
