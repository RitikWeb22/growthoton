import type { Metadata } from 'next';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Privacy Policy',
	description: 'How Growthoton collects, stores, and protects customer inquiries and business registration details.',
	path: '/privacy',
});

export default function PrivacyPage() {
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Privacy Policy', path: '/privacy' },
	]);

	return (
		<main className="page-shell">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<div className="container" style={{ maxWidth: 820 }}>
				<span className="eyebrow">Legal</span>
				<h1 className="section-title" style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>
					Privacy Policy
				</h1>
				<div className="form-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
					<section>
						<h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>1. Information We Collect</h2>
						<p style={{ margin: 0, color: 'var(--ink-muted)' }}>
							When you submit a project quote inquiry, business registration, or digital marketing consultation
							request on Growthoton, we collect the contact details and project information you voluntarily
							provide (such as your name, email address, phone number, location, and message).
						</p>
					</section>
					<section>
						<h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>2. How We Use Your Information</h2>
						<p style={{ margin: 0, color: 'var(--ink-muted)' }}>
							Customer inquiry details are kept private and used solely to respond to your request, coordinate
							with relevant local contractors, or deliver requested digital marketing consultations. We never
							publish personal customer contact details on public pages.
						</p>
					</section>
					<section>
						<h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>3. Contractor Listings</h2>
						<p style={{ margin: 0, color: 'var(--ink-muted)' }}>
							Business profiles published in our directory display business-approved contact details, service
							descriptions, locations, and portfolio images so prospective customers can reach them directly.
						</p>
					</section>
					<section>
						<h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>4. Data Security &amp; Contact</h2>
						<p style={{ margin: 0, color: 'var(--ink-muted)' }}>
							Access to stored leads and inquiries is restricted to authorized platform administrators. To
							request updates or deletion of your inquiry data, contact us at hello@growthoton.com.
						</p>
					</section>
				</div>
			</div>
		</main>
	);
}
