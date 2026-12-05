import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';

const SIDES = [
	{
		id: 'owners',
		label: 'Hiring for a project',
		title: 'Know who you are hiring before the first call.',
		points: [
			'Profiles with services, service areas and past work',
			'Filter by trade and city',
			'Contact the business directly, no booking fees',
		],
		cta: { href: '/contractors', label: 'Find a contractor' },
		image: '/images/living-room.jpg',
		alt: 'Bright, finished living room with oak floors and a grey sofa',
	},
	{
		id: 'pros',
		label: 'Running a trade business',
		title: 'Get found by people already planning a job.',
		points: [
			'A public profile with your photos and services',
			'Inquiries sent straight to you',
			'Ads, social and local SEO when you want to grow faster',
		],
		cta: { href: '/register', label: 'List your business' },
		image: '/images/for-professionals.jpg',
		alt: 'Contractor holding a tablet inside a completed modern home',
	},
];

export function TwoSides() {
	return (
		<section id="why-choose" className="lp-section lp-sides" aria-labelledby="lp-sides-title">
			<div className="container">
				<div className="lp-sides-head" data-reveal>
					<h2 id="lp-sides-title" className="lp-display lp-h2">
						Built for both sides of the&nbsp;job.
					</h2>
					<p className="lp-lead">
						Homeowners get a clear view of who does what nearby. Trade businesses get a place to show their
						work and the tools to bring in more of it.
					</p>
				</div>

				<div className="lp-sides-grid">
					{SIDES.map((side, idx) => (
						<article
							key={side.id}
							className={`lp-side lp-side-${side.id}`}
							data-reveal
							style={{ '--i': idx } as React.CSSProperties}
						>
							<img src={side.image} alt={side.alt} loading="lazy" className="lp-side-img" />
							<div className="lp-side-scrim" aria-hidden="true" />
							<div className="lp-side-body">
								<p className="lp-side-label">{side.label}</p>
								<h3 className="lp-display lp-side-title">{side.title}</h3>
								<ul className="lp-side-points">
									{side.points.map((p) => (
										<li key={p}>
											<Check size={16} strokeWidth={2.4} aria-hidden="true" />
											<span>{p}</span>
										</li>
									))}
								</ul>
								<Link href={side.cta.href} className="lp-btn lp-btn-light">
									<span>{side.cta.label}</span>
									<ArrowUpRight size={17} aria-hidden="true" />
								</Link>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
