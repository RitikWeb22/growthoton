import type { Metadata } from 'next';
import Link from 'next/link';
import './services.css';
import { ServicesDirectory } from '@/components/services-directory';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';
import { breadcrumbJsonLd, buildPageMetadata, itemListJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
	title: 'Home & Construction Services Directory in India',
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
		'home maintenance services India',
	],
});

interface CategorySeoRow {
	id: string;
	name: string;
	description: string;
}

async function fetchVisibleCategories(): Promise<CategorySeoRow[]> {
	try {
		await ensureDatabaseSeeded();
		const res = await query<CategorySeoRow>(
			'SELECT id, name, description FROM categories WHERE visible = TRUE ORDER BY sort_order ASC, name ASC',
		);
		return res.rows;
	} catch {
		return [];
	}
}

export default async function ServicesPage() {
	const categories = await fetchVisibleCategories();

	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Services', path: '/services' },
	]);

	const listSchema =
		categories.length > 0
			? itemListJsonLd(
					'Home & Construction Service Categories on Growthoton',
					categories.map((cat) => ({
						name: cat.name,
						url: `/contractors?category=${cat.id}`,
						description: cat.description || undefined,
					})),
				)
			: null;

	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			{listSchema && (
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
			)}
			<ServicesDirectory />
			{categories.length > 0 && (
				<nav className="sr-only" aria-label="Home and construction service categories">
					<h2>All Service Categories</h2>
					<ul>
						{categories.map((cat) => (
							<li key={cat.id}>
								<Link href={`/contractors?category=${cat.id}`}>
									{cat.name} — {cat.description}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			)}
		</>
	);
}
