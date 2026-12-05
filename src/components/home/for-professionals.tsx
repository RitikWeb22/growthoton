import Link from 'next/link';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

const BENEFITS = [
	'Get discovered by potential customers searching in your service area',
	'Showcase your business profile, services, and completed project gallery online',
	'Generate more qualified customer inquiries directly from your listing',
	'Improve your digital presence with dedicated local search visibility',
	'Access professional Meta Ads, Google Ads, and SEO marketing services',
];

export function ForProfessionals() {
	return (
		<section className="pros-section">
			<div className="container pros-grid">
				<div data-anim>
					<span className="eyebrow">For Contractors &amp; Business Owners</span>
					<h2 className="pros-title">Grow Your Business. Reach More Customers.</h2>
					<p className="pros-lead">
						Whether you run a civil contracting firm, interior studio, or local trade service, Growthoton helps
						homeowners and commercial clients find your work and contact you directly.
					</p>

					<ul className="pros-perks">
						{BENEFITS.map((benefit) => (
							<li key={benefit}>
								<CheckCircle2 size={18} aria-hidden="true" />
								<span>{benefit}</span>
							</li>
						))}
					</ul>

					<div className="pros-actions">
						<Link href="/register" className="btn-primary">
							<span>List Your Business</span>
							<ArrowUpRight size={17} />
						</Link>
						<Link href="/marketing" className="btn-ghost-dark">
							<span>Explore Marketing Services</span>
							<ArrowUpRight size={17} />
						</Link>
					</div>
				</div>

				<div className="pros-visual" data-anim data-anim-delay="100">
					<img
						src="/images/for-professionals.jpg"
						width={1000}
						height={750}
						alt="Experienced contractor standing in a finished contemporary living space"
						loading="lazy"
					/>
				</div>
			</div>
		</section>
	);
}
