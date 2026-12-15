import type { Metadata } from 'next';
import '../contractors.css';
import { ContractorProfile } from '@/components/contractor-profile';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';
import { absoluteUrl, breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

interface ContractorSeoRow {
	id: string;
	name: string;
	slug: string;
	location: string;
	service_locations: string;
	description: string;
	phone: string;
	email: string;
	website: string;
	cover_image: string;
	services_offered: string;
	category_name: string | null;
}

async function fetchContractorForSeo(idOrSlug: string): Promise<ContractorSeoRow | null> {
	try {
		await ensureDatabaseSeeded();
		const res = await query<ContractorSeoRow>(
			`SELECT c.id, c.name, c.slug, c.location, c.service_locations, c.description,
			        c.phone, c.email, c.website, c.cover_image, c.services_offered,
			        cat.name AS category_name
			 FROM contractors c
			 LEFT JOIN categories cat ON cat.id = c.category_id
			 WHERE (c.slug = $1 OR c.id = $1) AND c.published = TRUE
			 LIMIT 1`,
			[idOrSlug],
		);
		return res.rows[0] || null;
	} catch {
		return null;
	}
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ id: string }>;
}): Promise<Metadata> {
	const { id } = await params;
	const c = await fetchContractorForSeo(id);

	if (!c) {
		return buildPageMetadata({
			title: 'Contractor Profile Not Found',
			description: 'Explore verified local contractor profiles, services, and project portfolios on Growthoton.',
			path: `/contractors/${id}`,
			noindex: true,
		});
	}

	const trade = c.category_name || 'Local Contractor';
	const title = `${c.name} — ${trade} in ${c.location}`;
	const description =
		c.description?.slice(0, 155) ||
		`Hire ${c.name} for ${trade} in ${c.location}. View services offered, project gallery, and request a direct quote on Growthoton.`;

	return buildPageMetadata({
		title,
		description,
		path: `/contractors/${c.slug || c.id}`,
		image: c.cover_image || '/images/hero-contractors.jpg',
		keywords: [c.name, trade, `${trade} in ${c.location}`, c.location, 'Growthoton'],
	});
}

export default async function ContractorDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const c = await fetchContractorForSeo(id);

	const businessSchema = c
		? {
				'@context': 'https://schema.org',
				'@type': 'HomeAndConstructionBusiness',
				name: c.name,
				url: absoluteUrl(`/contractors/${c.slug || c.id}`),
				image: absoluteUrl(c.cover_image || '/images/hero-contractors.jpg'),
				description: c.description || undefined,
				telephone: c.phone || undefined,
				email: c.email || undefined,
				sameAs: c.website ? [c.website] : undefined,
				knowsAbout: c.category_name ? [c.category_name] : undefined,
				address: {
					'@type': 'PostalAddress',
					addressLocality: c.location,
					addressCountry: 'IN',
				},
				areaServed: c.service_locations
					? c.service_locations.split(',').map((s) => s.trim()).filter(Boolean)
					: [c.location],
				makesOffer: c.services_offered
					? c.services_offered
							.split(',')
							.map((s) => s.trim())
							.filter(Boolean)
							.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } }))
					: undefined,
			}
		: null;

	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Contractors', path: '/contractors' },
		{ name: c?.name || 'Profile', path: `/contractors/${c?.slug || id}` },
	]);

	return (
		<main>
			{businessSchema && (
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema) }} />
			)}
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<ContractorProfile />
		</main>
	);
}
