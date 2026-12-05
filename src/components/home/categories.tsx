'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FlatIcon } from '@/components/flat-icons';
import { useTrades } from './trades-context';

function providerLabel(count: number) {
	if (count === 0) return 'New listings opening';
	return `${count} ${count === 1 ? 'provider' : 'providers'} listed`;
}

export function Categories() {
	const { trades } = useTrades();
	const [activeId, setActiveId] = useState<string | null>(null);
	const items = trades.slice(0, 10);
	const active = items.find((t) => t.id === activeId) || items[0];

	return (
		<section id="categories" className="lp-section lp-trades" aria-labelledby="lp-trades-title">
			<div className="container lp-trades-grid">
				<div className="lp-trades-aside">
					<div className="lp-trades-head" data-reveal>
						<h2 id="lp-trades-title" className="lp-display lp-h2">
							Every trade a project needs, in one&nbsp;place.
						</h2>
						<p className="lp-lead">
							From the foundation to the final coat of paint. Pick a trade to see who works near you.
						</p>
					</div>

					{active ? (
						<div className="lp-spec" data-reveal aria-live="polite">
							<div className="lp-spec-grid" aria-hidden="true" />
							<div className="lp-spec-icon" aria-hidden="true">
								<FlatIcon name={active.meta.iconName || active.name} size={38} />
							</div>
							<p className="lp-spec-label">Trade</p>
							<h3 className="lp-spec-title">{active.meta.displayName}</h3>
							<p className="lp-spec-desc">{active.meta.description}</p>
							<div className="lp-spec-foot">
								<span>{providerLabel(active.count)}</span>
								<Link href={active.href} className="lp-link">
									See providers <ArrowUpRight size={16} aria-hidden="true" />
								</Link>
							</div>
						</div>
					) : null}
				</div>

				<ul className="lp-trade-list">
					{items.map((t, idx) => {
						const isActive = active?.id === t.id;
						return (
							<li key={t.id} data-reveal style={{ '--i': idx } as React.CSSProperties}>
								<Link
									href={t.href}
									className={`lp-trade-row${isActive ? ' is-active' : ''}`}
									onMouseEnter={() => setActiveId(t.id)}
									onFocus={() => setActiveId(t.id)}
								>
									<span className="lp-trade-icon" aria-hidden="true">
										<FlatIcon name={t.meta.iconName || t.name} size={28} />
									</span>
									<span className="lp-trade-text">
										<span className="lp-trade-name">{t.meta.displayName}</span>
										<span className="lp-trade-desc">{t.meta.description}</span>
									</span>
									<span className="lp-trade-count">{t.count > 0 ? t.count : ''}</span>
									<ArrowUpRight className="lp-trade-arrow" size={18} aria-hidden="true" />
								</Link>
							</li>
						);
					})}
				</ul>
			</div>

			<div className="container lp-trades-more" data-reveal>
				<Link href="/services" className="lp-btn lp-btn-ghost">
					<span>Browse all services</span>
					<ArrowUpRight size={17} aria-hidden="true" />
				</Link>
			</div>
		</section>
	);
}
