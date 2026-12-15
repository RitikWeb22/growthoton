import Link from 'next/link';
import { Check } from 'lucide-react';

const SIDES = [
	{
		id: 'owners',
		badge: 'For homeowners',
		title: 'Know who you are hiring before the first call.',
		points: [
			'Profiles with services, service areas, and past work',
			'Filter by trade and city',
			'Contact specialists directly with zero booking fees',
		],
		cta: { href: '/contractors', label: 'Browse specialists', primary: true },
		image: '/images/living-room.jpg',
		alt: 'Bright, finished living room with oak floors and a grey sofa',
	},
	{
		id: 'pros',
		badge: 'For trade practices',
		title: 'Get found by people already planning a job.',
		points: [
			'Public profile with your project photos and services',
			'Direct client inquiries sent straight to you',
			'Meta Ads, Google Ads, and Local SEO when you want to scale',
		],
		cta: { href: '/register', label: 'List your practice', primary: false },
		image: '/images/for-professionals.jpg',
		alt: 'Contractor holding a tablet inside a completed modern home',
	},
];

export function TwoSides() {
	return (
		<section id="why-choose" className="lp-section lp-sides" aria-labelledby="lp-sides-title">
			<div className="container">
				<div className="lp-sides-head">
					<h2 id="lp-sides-title" className="lp-display lp-h2">
						Built for both sides of the&nbsp;job.
					</h2>
					<p className="lp-lead">
						Homeowners compare vetted specialists. Trade practices showcase work and win direct inquiries.
					</p>
				</div>

				<div className="lp-sides-grid">
					{SIDES.map((side) => (
						<article key={side.id} className={`lp-side-card lp-side-${side.id}`}>
							<div className="lp-side-media">
								<img src={side.image} alt={side.alt} loading="lazy" />
							</div>
							<div className="lp-side-content">
								<span className="lp-side-badge">{side.badge}</span>
								<h3 className="lp-display lp-side-heading">{side.title}</h3>
								<ul className="lp-side-list">
									{side.points.map((p) => (
										<li key={p}>
											<Check size={15} strokeWidth={2.2} aria-hidden="true" />
											<span>{p}</span>
										</li>
									))}
								</ul>
								<div className="lp-side-foot">
									<Link
										href={side.cta.href}
										className={`lp-btn lp-side-btn ${side.cta.primary ? 'lp-btn-primary' : 'lp-btn-ghost'}`}
									>
										{side.cta.label}
									</Link>
								</div>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
