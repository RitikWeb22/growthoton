'use client';

import Link from 'next/link';
import { ArrowRight, Camera } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { getMediaUrl } from '@/lib/marketplace-meta';

const CURATED_SHOWCASE = [
	{
		title: 'Turnkey Structural & Civil Execution',
		category: 'Construction & Civil',
		image: '/images/hero-contractors.jpg',
		href: '/contractors',
	},
	{
		title: 'Custom Material & Interior Planning',
		category: 'Interior Design',
		image: '/images/how-it-works.jpg',
		href: '/contractors',
	},
	{
		title: 'Contemporary Residential Finishing',
		category: 'Home Renovation',
		image: '/images/for-professionals.jpg',
		href: '/contractors',
	},
	{
		title: 'Digital Lead & Brand Growth',
		category: 'Digital Marketing',
		image: '/images/digital-marketing.jpg',
		href: '/marketing',
	},
];

export function WorkShowcase() {
	const contractors = usePocketbaseRecords('contractors', { sort: '-featured,-created', perPage: 20 });

	const dbPhotos: { title: string; category: string; image: string; href: string }[] = [];
	for (const c of contractors.records) {
		if (Array.isArray(c.portfolio)) {
			for (const file of c.portfolio) {
				const url = getMediaUrl(file);
				if (url) {
					dbPhotos.push({
						title: c.name,
						category: c.expand?.category?.name || c.location || 'Project Portfolio',
						image: url,
						href: `/contractors/${c.slug || c.id}`,
					});
				}
				if (dbPhotos.length >= 4) break;
			}
		}
		if (dbPhotos.length >= 4) break;
	}

	const items = dbPhotos.length >= 4 ? dbPhotos : [...dbPhotos, ...CURATED_SHOWCASE].slice(0, 4);

	return (
		<section className="section-block-alt">
			<div className="container">
				<div className="section-header-row" data-anim>
					<div>
						<span className="eyebrow">
							<Camera size={14} />
							<span>Work Showcase</span>
						</span>
						<h2 className="section-title">Real Spaces &amp; Project Craftsmanship</h2>
						<p className="section-lead">
							Inspect completed builds, interior finishes, and real contractor portfolios before you reach out.
						</p>
					</div>
					<Link href="/contractors" className="btn-outline">
						<span>Browse Portfolios</span>
						<ArrowRight size={16} />
					</Link>
				</div>

				<div className="showcase-grid">
					{items.map((item, idx) => (
						<Link
							key={`${item.title}-${idx}`}
							href={item.href}
							className="showcase-card"
							data-anim
							data-anim-delay={String((idx % 4) * 100)}
						>
							<div className="showcase-media">
								<img src={item.image} alt={item.title} loading="lazy" />
							</div>
							<div className="showcase-caption">
								<span className="showcase-tag">{item.category}</span>
								<h3>{item.title}</h3>
							</div>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
