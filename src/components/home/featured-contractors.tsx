'use client';

import Link from 'next/link';
import { ArrowRight, Building2, MapPin, ShieldCheck } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { getMediaUrl } from '@/lib/marketplace-meta';

export function FeaturedContractors() {
	const list = usePocketbaseRecords('contractors', {
		sort: '-featured,-created',
		expand: 'category',
		perPage: 6,
	});

	if (list.isLoading || list.records.length === 0) {
		return null;
	}

	return (
		<section className="section-block-alt">
			<div className="container">
				<div className="section-header-row" data-anim>
					<div>
						<span className="eyebrow">Featured Businesses</span>
						<h2 className="section-title">Local Contractors &amp; Professionals</h2>
						<p className="section-lead">
							Explore published business profiles, view completed work, and reach out directly for a quote.
						</p>
					</div>
					<Link href="/contractors" className="btn-outline">
						<span>Explore Full Directory</span>
						<ArrowRight size={16} />
					</Link>
				</div>

				<div className="contractors-grid">
					{list.records.map((c) => {
						const coverUrl = getMediaUrl(c.cover_image) || getMediaUrl(c.portfolio?.[0]);
						const logoUrl = getMediaUrl(c.logo);
						const profileHref = `/contractors/${c.slug || c.id}`;

						return (
							<article key={c.id} className="contractor-card" data-anim>
								<div className="contractor-card-media">
									{coverUrl ? (
										<img src={coverUrl} alt={`${c.name} featured project`} loading="lazy" />
									) : (
										<div className="contractor-card-placeholder">
											<Building2 size={32} />
										</div>
									)}
									{c.verified === true && (
										<span className="contractor-verified-pill">
											<ShieldCheck size={13} /> Verified
										</span>
									)}
								</div>

								<div className="contractor-card-body">
									<div className="contractor-card-top">
										{logoUrl ? (
											<img src={logoUrl} alt={`${c.name} logo`} className="contractor-logo" />
										) : (
											<div className="contractor-logo-fallback" aria-hidden="true">
												{c.name?.charAt(0)?.toUpperCase() || 'C'}
											</div>
										)}
										<div>
											<h3 className="contractor-card-title">{c.name}</h3>
											<div className="contractor-card-meta">
												<MapPin size={13} />
												<span>
													{c.expand?.category?.name ? `${c.expand.category.name} · ` : ''}
													{c.location}
												</span>
											</div>
										</div>
									</div>

									<p className="contractor-card-desc">
										{c.description || 'View full profile, service locations, and project gallery.'}
									</p>

									<div className="contractor-card-actions">
										<Link href={profileHref} className="btn-outline" style={{ flex: 1 }}>
											View Profile
										</Link>
										<Link href={`${profileHref}#inquiry`} className="btn-primary-sm" style={{ flex: 1 }}>
											Get Quote
										</Link>
									</div>
								</div>
							</article>
						);
					})}
				</div>
			</div>
		</section>
	);
}
