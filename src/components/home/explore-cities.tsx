'use client';

import Link from 'next/link';
import { ArrowRight, MapPin, Building2 } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';

const DEFAULT_CITIES = [
	'Mumbai',
	'Delhi NCR',
	'Bengaluru',
	'Hyderabad',
	'Pune',
	'Ahmedabad',
	'Chennai',
	'Kolkata',
	'Jaipur',
	'Chandigarh',
	'Surat',
	'Lucknow',
];

export function ExploreCities() {
	const contractors = usePocketbaseRecords('contractors', { perPage: 200 });

	const counts = new Map<string, number>();
	for (const c of contractors.records) {
		const loc = String(c.location || '').trim();
		if (loc) {
			counts.set(loc, (counts.get(loc) || 0) + 1);
		}
	}

	// Merge database cities first, then fill with popular cities up to 12
	const dbCities = Array.from(counts.keys());
	const cityList = Array.from(new Set([...dbCities, ...DEFAULT_CITIES])).slice(0, 12);

	return (
		<section className="section-block">
			<div className="container">
				<div className="section-header-row" data-anim>
					<div>
						<span className="eyebrow">
							<Building2 size={14} />
							<span>Local Coverage</span>
						</span>
						<h2 className="section-title">Explore Contractors by City</h2>
						<p className="section-lead">
							Select your city to discover active contractors, interior studios, and service businesses near you.
						</p>
					</div>
					<Link href="/contractors" className="btn-outline">
						<span>All Locations</span>
						<ArrowRight size={16} />
					</Link>
				</div>

				<div className="cities-grid">
					{cityList.map((city, idx) => {
						const count = counts.get(city) || 0;
						return (
							<Link
								key={city}
								href={`/contractors?location=${encodeURIComponent(city)}`}
								className="city-card"
								data-anim
								data-anim-delay={String(((idx % 4) * 100) % 400)}
							>
								<div className="city-icon" aria-hidden="true">
									<MapPin size={18} />
								</div>
								<div className="city-info">
									<strong>{city}</strong>
									<span>{count > 0 ? `${count} ${count === 1 ? 'listing' : 'listings'}` : 'Explore pros'}</span>
								</div>
								<ArrowRight size={15} className="city-arrow" />
							</Link>
						);
					})}
				</div>
			</div>
		</section>
	);
}
