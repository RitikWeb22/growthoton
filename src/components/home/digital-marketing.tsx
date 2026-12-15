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
				<div className="lp-growth-head">
					<div>
						<h2 id="lp-growth-title" className="lp-display lp-h2">
							A full order book, not just a&nbsp;listing.
						</h2>
						<p className="lp-lead">
							Turn completed project photos into targeted local campaigns across search and social.
						</p>
					</div>
					<Link href="/marketing" className="lp-btn lp-btn-ghost lp-growth-btn">
						See all marketing services
					</Link>
				</div>

				<div className="lp-growth-grid">
					<article className="lp-growth-feature">
						<div className="lp-growth-media">
							<img
								src="/images/digital-marketing.jpg"
								alt="Laptop showing a campaign dashboard on a desk with material swatches"
								width={1264}
								height={848}
								loading="lazy"
							/>
						</div>
						<div className="lp-growth-feature-body">
							<h3 className="lp-display">Campaigns built around your finished work.</h3>
							<p>
								Your project photos become the ads, posts, and local pages that bring the next client in.
							</p>
						</div>
					</article>

					<div className="lp-growth-tiles">
						{featured.map((service) => (
							<Link
								key={service.id}
								href={`/marketing?service=${encodeURIComponent(service.title)}#marketing-form`}
								className="lp-growth-tile"
							>
								<span className="lp-growth-icon" aria-hidden="true">
									<FlatIcon name={service.id} size={24} />
								</span>
								<h3>{service.title}</h3>
								<p>{service.description}</p>
								<span className="lp-growth-outcome">
									<span>{service.outcome}</span>
									<ArrowUpRight size={15} aria-hidden="true" />
								</span>
							</Link>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
