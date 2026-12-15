import type { Metadata } from 'next';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Terms & Conditions',
	description: 'Terms governing use of the Growthoton contractor directory and digital marketing platform.',
	path: '/terms',
});

export default function TermsPage() {
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Terms & Conditions', path: '/terms' },
	]);

	return (
		<main className="page-shell">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<div className="container" style={{ maxWidth: 820 }}>
				<span className="eyebrow">Legal</span>
				<h1 className="section-title" style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>
					Terms &amp; Conditions
				</h1>
				<div className="form-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
					<section>
						<h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>1. Marketplace Role</h2>
						<p style={{ margin: 0, color: 'var(--ink-muted)' }}>
							Growthoton provides a discovery directory and inquiry routing platform connecting customers with
							independent local contractors and service businesses. Project contracts, pricing, timelines, and
							warranties are agreed directly between the customer and the selected service provider.
						</p>
					</section>
					<section>
						<h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>2. Business Listings</h2>
						<p style={{ margin: 0, color: 'var(--ink-muted)' }}>
							Businesses applying for a listing agree to provide accurate business details, service areas, and
							authentic project portfolio imagery. Growthoton reserves the right to review, approve, or
							unpublish listings at any time.
						</p>
					</section>
					<section>
						<h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>3. Digital Marketing Services</h2>
						<p style={{ margin: 0, color: 'var(--ink-muted)' }}>
							Digital marketing engagements (including Meta Ads, Google Ads, Local SEO, and Website
							Development) are governed by separate service proposals agreed upon after consultation.
						</p>
					</section>
				</div>
			</div>
		</main>
	);
}
