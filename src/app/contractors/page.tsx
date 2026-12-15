import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import './contractors.css';
import { ContractorDirectory } from '@/components/contractor-directory';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';
import { breadcrumbJsonLd, buildPageMetadata, itemListJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
	title: 'Verified Local Contractors Directory in India',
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
		'plumbers and electricians near me',
	],
});

interface ContractorSeoSummary {
	id: string;
	name: string;
	slug: string;
	location: string;
	description: string;
	cover_image: string;
	category_name: string | null;
}

async function fetchPublishedContractors(): Promise<ContractorSeoSummary[]> {
	try {
		await ensureDatabaseSeeded();
		const res = await query<ContractorSeoSummary>(
			`SELECT c.id, c.name, c.slug, c.location, c.description, c.cover_image,
			        cat.name AS category_name
			 FROM contractors c
			 LEFT JOIN categories cat ON cat.id = c.category_id
			 WHERE c.published = TRUE
			 ORDER BY c.featured DESC, c.updated_at DESC
			 LIMIT 100`,
		);
		return res.rows;
	} catch {
		return [];
	}
}

export default async function ContractorsPage() {
	const contractors = await fetchPublishedContractors();

	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Contractors', path: '/contractors' },
	]);

	const listSchema =
		contractors.length > 0
			? itemListJsonLd(
					'Verified Local Contractors on Growthoton',
					contractors.map((c) => ({
						name: `${c.name} — ${c.category_name || 'Contractor'} in ${c.location}`,
						url: `/contractors/${c.slug || c.id}`,
						description: c.description?.slice(0, 160) || undefined,
						image: c.cover_image || '/images/hero-contractors.jpg',
					})),
				)
			: null;

	return (
		<main>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			{listSchema && (
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
			)}
			<Suspense fallback={<div className="section"><p>Loading directory…</p></div>}>
				<ContractorDirectory />
			</Suspense>
			{contractors.length > 0 && (
				<nav className="sr-only" aria-label="Published contractor profiles">
					<h2>Verified Contractors Directory</h2>
					<ul>
						{contractors.map((c) => (
							<li key={c.id}>
								<Link href={`/contractors/${c.slug || c.id}`}>
									{c.name} — {c.category_name || 'Local Contractor'} in {c.location}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			)}
		</main>
	);
}
