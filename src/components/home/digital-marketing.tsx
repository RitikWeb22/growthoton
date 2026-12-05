import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FlatIcon } from '@/components/flat-icons';
import { MARKETING_SERVICES } from '@/lib/marketplace-meta';

const FEATURED_IDS = ['google-ads', 'meta-ads', 'local-seo', 'social-media'];

export function DigitalMarketingSection() {
	const featured = FEATURED_IDS.map((id) => MARKETING_SERVICES.find((s) => s.id === id)).filter(
		(s): s is (typeof MARKETING_SERVICES)[number] => Boolean(s),
	);

	return (
		<section className="lp-section lp-growth" aria-labelledby="lp-growth-title">
			<div className="container">
				<div className="lp-growth-head" data-reveal>
					<div>
						<p className="lp-kicker">Digital marketing for trades</p>
						<h2 id="lp-growth-title" className="lp-display lp-h2">
							A full order book, not just a&nbsp;listing.
						</h2>
					</div>
					<Link href="/marketing" className="lp-btn lp-btn-ghost">
						<span>See all marketing services</span>
						<ArrowUpRight size={17} aria-hidden="true" />
					</Link>
				</div>

				<div className="lp-bento">
					<figure className="lp-bento-feature" data-reveal>
						<img
							src="/images/digital-marketing.jpg"
							alt="Laptop showing a campaign dashboard on a desk with material swatches"
							width={1264}
							height={848}
							loading="lazy"
						/>
						<figcaption>
							<strong>Campaigns built around your finished work.</strong>
							<span>
								Your project photos become the ads, posts and pages that bring the next customer in.
							</span>
						</figcaption>
					</figure>

					{featured.map((service, idx) => (
						<Link
							key={service.id}
							href={`/marketing?service=${encodeURIComponent(service.title)}#marketing-form`}
							className="lp-bento-tile"
							data-reveal
							style={{ '--i': idx + 1 } as React.CSSProperties}
						>
							<span className="lp-bento-icon" aria-hidden="true">
								<FlatIcon name={service.id} size={32} />
							</span>
							<h3>{service.title}</h3>
							<p>{service.description}</p>
							<span className="lp-bento-outcome">
								{service.outcome}
								<ArrowUpRight size={16} aria-hidden="true" />
							</span>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
