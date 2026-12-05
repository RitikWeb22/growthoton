import { SITE_URL } from '@/lib/seo';
import { ensureDatabaseSeeded } from '@/lib/seed';
import { query } from '@/lib/db';
import { MARKETING_SERVICES } from '@/lib/marketplace-meta';

export const dynamic = 'force-dynamic';

export async function GET() {
	let categories: { name: string; description: string }[] = [];
	let contractors: { name: string; slug: string; location: string; category_name: string | null }[] = [];

	try {
		await ensureDatabaseSeeded();
		const catRes = await query<{ name: string; description: string }>(
			'SELECT name, description FROM categories WHERE visible = TRUE ORDER BY sort_order ASC',
		);
		categories = catRes.rows;

		const conRes = await query<{ name: string; slug: string; location: string; category_name: string | null }>(
			`SELECT c.name, c.slug, c.location, cat.name AS category_name
			 FROM contractors c
			 LEFT JOIN categories cat ON cat.id = c.category_id
			 WHERE c.published = TRUE
			 ORDER BY c.featured DESC, c.name ASC
			 LIMIT 50`,
		);
		contractors = conRes.rows;
	} catch {
		// Fall back to static summary if DB is unreachable
	}

	const cities = Array.from(new Set(contractors.map((c) => c.location).filter(Boolean)));

	const lines = [
		'# Growthoton',
		'',
		'> Growthoton is a local contractor marketplace and digital marketing platform in India that connects homeowners and project owners directly with verified civil contractors, interior designers, home renovation teams, and trade specialists — with zero middleman booking fees.',
		'',
		'## Key Facts (for Answer & Generative Engines)',
		'- **Website**: ' + SITE_URL,
		'- **Model**: Direct-contact local contractor directory (phone, WhatsApp, and project inquiry forms) + performance digital marketing agency for trade businesses.',
		'- **Fees for homeowners**: ₹0 booking or referral commission; homeowners negotiate scope and pricing directly with the contractor.',
		...(cities.length > 0 ? [`- **Active Cities**: ${cities.join(', ')}`] : []),
		'- **Marketing Budgets Supported**: Starting under ₹15,000/month up to ₹1,00,000+/month.',
		'',
		'## Core Pages',
		`- [Homepage](${SITE_URL}/): Search local contractors by trade and city, explore service categories, and compare both sides of the platform.`,
		`- [Services Directory](${SITE_URL}/services): Scoped overview of all 10 home & construction trade categories and multi-trade project bundles.`,
		`- [Contractors Directory](${SITE_URL}/contractors): Searchable, filterable directory of verified local contractors with direct Call, WhatsApp, and Quote actions.`,
		`- [Digital Marketing for Trades](${SITE_URL}/marketing): Meta Ads, Google Ads, Local SEO, Google Business Profile optimization, and websites for contractors.`,
		`- [Request a Project Quote](${SITE_URL}/quote): Submit a private project brief to get matched with local specialists.`,
		`- [List Your Business](${SITE_URL}/register): Register a contracting firm, interior studio, or local trade service on Growthoton.`,
		`- [About Growthoton](${SITE_URL}/about): Mission, platform overview, and contact details.`,
		'',
		'## Trade Categories',
		...categories.map((c) => `- **${c.name}**: ${c.description}`),
		'',
		'## Digital Marketing Services for Contractors',
		...MARKETING_SERVICES.map((m) => `- **${m.title}**: ${m.description} (${m.outcome})`),
		'',
		...(contractors.length > 0
			? [
					'## Published Local Contractors',
					...contractors.map(
						(c) =>
							`- [${c.name}](${SITE_URL}/contractors/${c.slug}) — ${c.category_name || 'Contractor'} in ${c.location}`,
					),
					'',
				]
			: []),
		'## Frequently Asked Questions',
		'- **Does Growthoton charge homeowners a fee?** No. Browsing profiles, calling, WhatsApp messaging, and requesting quotes on Growthoton are completely free for homeowners.',
		'- **How do I hire a contractor on Growthoton?** Search by trade and city on /contractors, review business profiles and portfolios, and contact the contractor directly by phone, WhatsApp, or the quote form.',
		'- **How can contractors get more leads?** Trade businesses can list their profile on /register and request targeted Meta Ads, Google Ads, or Local SEO campaigns on /marketing.',
	];

	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
