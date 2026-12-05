import { Suspense } from 'react';
import type { Metadata } from 'next';
import './contractors.css';
import { ContractorDirectory } from '@/components/contractor-directory';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Verified Local Contractors Directory',
	description:
		'Search and compare verified local contractors by trade and city across Delhi NCR, Mumbai, Bengaluru, Pune, Hyderabad, and Jaipur. Call, WhatsApp, or request a quote directly.',
	path: '/contractors',
	image: '/images/hero-contractors.jpg',
	keywords: [
		'verified contractors near me',
		'civil contractors Delhi NCR',
		'interior designers Mumbai',
		'home renovation Bengaluru',
		'local contractors directory India',
	],
});

export default function ContractorsPage() {
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Contractors', path: '/contractors' },
	]);

	return (
		<main>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<Suspense fallback={<div className="section"><p>Loading directory…</p></div>}>
				<ContractorDirectory />
			</Suspense>
		</main>
	);
}
