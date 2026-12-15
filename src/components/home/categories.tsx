'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FlatIcon } from '@/components/flat-icons';
import { useTrades } from './trades-context';

function specialistLabel(count: number) {
	if (count === 0) return 'Open';
	return `${count} ${count === 1 ? 'specialist' : 'specialists'}`;
}

export function Categories() {
	const { trades } = useTrades();
	const items = trades.slice(0, 9);

	return (
		<section id="categories" className="lp-section lp-trades" aria-labelledby="lp-trades-title">
			<div className="container">
				<div className="lp-trades-header">
					<div>
						<h2 id="lp-trades-title" className="lp-display lp-h2">
							Every trade a project needs, in one&nbsp;place.
						</h2>
						<p className="lp-lead">
							Compare vetted specialists across construction, interiors, and home maintenance.
						</p>
					</div>

					<Link href="/services" className="lp-btn lp-btn-ghost lp-trades-browse">
						Browse all services
					</Link>
				</div>

				<ul className="lp-trades-grid-modern">
					{items.map((t) => (
						<li key={t.id}>
							<Link href={t.href} className="lp-trade-card">
								<div className="lp-trade-card-top">
									<span className="lp-trade-card-icon" aria-hidden="true">
										<FlatIcon name={t.meta.iconName || t.name} size={26} />
									</span>
									<span className={`lp-trade-card-count${t.count > 0 ? ' has-count' : ''}`}>
										{specialistLabel(t.count)}
									</span>
								</div>

								<h3 className="lp-trade-card-title">{t.meta.displayName}</h3>
								<p className="lp-trade-card-desc">{t.meta.description}</p>

								<span className="lp-trade-card-foot">
									<span>Explore category</span>
									<ArrowUpRight size={15} aria-hidden="true" />
								</span>
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
