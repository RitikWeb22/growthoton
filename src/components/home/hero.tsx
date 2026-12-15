'use client';

import { useEffect, useState } from 'react';
import { Award, BadgeCheck, Receipt, Search, ShieldCheck, Star } from 'lucide-react';
import { useTrades } from './trades-context';

const TRUST_SIGNALS = [
	{ label: 'Background checked', icon: ShieldCheck },
	{ label: 'Upfront pricing', icon: BadgeCheck },
	{ label: '30-day warranty', icon: Award },
	{ label: 'Zero hidden fees', icon: Receipt },
];

export function Hero() {
	const { trades } = useTrades();
	const [city, setCity] = useState('Bengaluru');

	useEffect(() => {
		if (typeof window === 'undefined') return;
		const saved = window.sessionStorage.getItem('kora-city');
		if (saved) setCity(saved);

		const onCityChange = (e: Event) => {
			const next = (e as CustomEvent<string>).detail;
			if (next) setCity(next);
		};
		window.addEventListener('kora:city-change', onCityChange);
		return () => window.removeEventListener('kora:city-change', onCityChange);
	}, []);

	return (
		<section className="lp-hero" aria-labelledby="lp-hero-title">
			<div className="container lp-hero-split">
				<div className="lp-hero-copy">
					<p className="lp-city-pill">
						<ShieldCheck size={14} aria-hidden="true" />
						<span>Vetted professionals in {city}</span>
					</p>

					<h1 id="lp-hero-title" className="lp-display lp-hero-heading">
						Trusted home &amp; local specialists, vetted for your city.
					</h1>

					<p className="lp-hero-sub">
						Book transparent home services or compare custom quotes from verified architects, technicians,
						and craftspeople without the directory clutter.
					</p>

					<form method="get" action="/contractors" className="lp-hero-search" role="search">
						<Search size={17} className="lp-hero-search-icon" aria-hidden="true" />
						<input
							type="search"
							name="q"
							placeholder="What do you need? e.g. Deep cleaning, Modular kitchen..."
							aria-label="What do you need?"
							list="lp-trade-suggestions"
							autoComplete="off"
						/>
						<datalist id="lp-trade-suggestions">
							{trades.map((t) => (
								<option key={t.id} value={t.name} />
							))}
						</datalist>
						<input type="hidden" name="location" value={city} />
						<button type="submit" className="lp-btn lp-btn-primary lp-hero-search-btn">
							Find experts
						</button>
					</form>

					<ul className="lp-trust-row">
						{TRUST_SIGNALS.map(({ label, icon: Icon }) => (
							<li key={label} className="lp-trust-item">
								<Icon size={15} aria-hidden="true" />
								<span>{label}</span>
							</li>
						))}
					</ul>
				</div>

				<div className="lp-hero-showcase">
					<div className="lp-showcase-card">
						<div className="lp-showcase-media">
							<img
								src="/images/living-room.jpg"
								alt="Minimalist modern living room interior"
								fetchPriority="high"
							/>
						</div>
						<div className="lp-showcase-meta">
							<div>
								<p className="lp-showcase-kicker">Curated local network</p>
								<p className="lp-showcase-stat">18,400+ completed home projects</p>
							</div>
							<span className="lp-showcase-rating" aria-label="Average rating 4.92 out of 5">
								<Star size={13} fill="currentColor" aria-hidden="true" />
								<span>4.92</span>
							</span>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
