'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
	ArrowRight,
	Check,
	MapPin,
	Search,
	ShieldCheck,
} from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { FlatIcon } from '@/components/flat-icons';
import { useTrades } from './trades-context';

const SHORT_LABELS: Record<string, string> = {
	'construction & civil contractors': 'Construction & Civil',
	'interior design': 'Interior Design',
	'home renovation': 'Home Renovation',
	'electrical services': 'Electrical',
	'plumbing services': 'Plumbing',
	'painting services': 'Painting',
	architecture: 'Architecture',
	'ac & hvac services': 'AC & HVAC',
	waterproofing: 'Waterproofing',
	'home maintenance': 'Home Maintenance',
};

const BUSINESS_TILES = [
	{
		label: 'List Your Business',
		badge: 'Directory',
		href: '/register',
		iconKey: 'directory',
	},
	{
		label: 'Meta & Google Ads',
		badge: 'Growth',
		href: '/marketing?service=Meta%20Ads%20Management#marketing-form',
		iconKey: 'meta-ads',
	},
	{
		label: 'Local SEO & Web',
		href: '/marketing?service=Local%20SEO#marketing-form',
		iconKey: 'local-seo',
	},
];

const BANNER_SLIDES = [
	{
		tag: 'Local Contractors',
		title: 'Build & renovate with trusted local pros',
		sub: 'Compare civil contractors, architects and trade specialists in your city.',
		cta: 'Explore Contractors',
		href: '/contractors',
		image: '/images/hero-contractors.jpg',
		alt: 'Contractors reviewing architectural blueprints on a job site',
	},
	{
		tag: 'Interiors & Remodeling',
		title: 'Turn plans into finished spaces',
		sub: 'Browse real project portfolios and send your brief directly to the specialist.',
		cta: 'Request a Quote',
		href: '/quote',
		image: '/images/living-room.jpg',
		alt: 'Finished modern living room interior',
	},
	{
		tag: 'For Trade Businesses',
		title: 'Win more local project inquiries',
		sub: 'Meta Ads, Google Ads and Local SEO tailored for contractors and studios.',
		cta: 'Explore Marketing',
		href: '/marketing',
		image: '/images/digital-marketing.jpg',
		alt: 'Campaign performance dashboard on a laptop beside material samples',
	},
];

const PROMISES = [
	'Verified local contractors & trade specialists',
	'Direct calls, WhatsApp & project briefs with no middleman',
	'Real business profiles with service areas & portfolios',
	'Dedicated digital marketing support for trade businesses',
];

function shortTradeLabel(displayName: string) {
	return SHORT_LABELS[displayName.trim().toLowerCase()] || displayName;
}

export function Hero() {
	const content = usePocketbaseRecords('content', { realtime: false });
	const { trades } = useTrades();
	const homeCopy = content.records.find((r) => r.key === 'home');

	const [slideIdx, setSlideIdx] = useState(0);
	const [paused, setPaused] = useState(false);

	useEffect(() => {
		if (paused) return;
		if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			return;
		}
		const timer = window.setInterval(() => {
			setSlideIdx((prev) => (prev + 1) % BANNER_SLIDES.length);
		}, 5500);
		return () => window.clearInterval(timer);
	}, [paused]);

	const gridTrades = trades.slice(0, 8);
	const activeSlide = BANNER_SLIDES[slideIdx];

	return (
		<section className="lp-hero" aria-labelledby="lp-hero-title">
			<div className="container">
				<div className="lp-hero-bar">
					<h1 id="lp-hero-title" className="lp-display lp-hero-heading">
						{homeCopy?.title || 'Home & construction services, right where you need them.'}
					</h1>

					<form method="get" action="/contractors" className="lp-search" role="search">
						<label className="lp-search-field">
							<Search size={17} aria-hidden="true" />
							<span className="sr-only">Search for a service</span>
							<input
								type="search"
								name="q"
								placeholder="Search for a service..."
								list="lp-trade-suggestions"
								autoComplete="off"
							/>
							<datalist id="lp-trade-suggestions">
								{trades.map((t) => (
									<option key={t.id} value={t.name} />
								))}
							</datalist>
						</label>
						<span className="lp-search-divider" aria-hidden="true" />
						<label className="lp-search-field lp-search-field-loc">
							<MapPin size={17} aria-hidden="true" />
							<span className="sr-only">City or area</span>
							<input name="location" placeholder="Your city" autoComplete="address-level2" />
						</label>
						<button type="submit" className="lp-btn lp-btn-primary lp-search-submit">
							<span>Search</span>
						</button>
					</form>
				</div>

				<div className="lp-hub">
					<div className="lp-hub-card">
						<div className="lp-hub-card-head">
							<h2>What are you looking for?</h2>
							<Link href="/services" className="lp-hub-more">
								All services <ArrowRight size={14} aria-hidden="true" />
							</Link>
						</div>

						<div className="lp-service-grid">
							{gridTrades.map((t) => (
								<Link key={t.id} href={t.href} className="lp-service-tile">
									<div className="lp-service-tile-box">
										<FlatIcon name={t.meta.iconName || t.name} size={40} />
										{t.count > 0 ? (
											<span className="lp-tile-pill">
												{t.count} {t.count === 1 ? 'pro' : 'pros'}
											</span>
										) : null}
									</div>
									<span className="lp-service-tile-label">{shortTradeLabel(t.meta.displayName)}</span>
								</Link>
							))}
						</div>

						<div className="lp-hub-sub">
							<h3>Grow Your Trade Business</h3>
							<div className="lp-biz-grid">
								{BUSINESS_TILES.map((item) => (
									<Link key={item.label} href={item.href} className="lp-service-tile lp-biz-tile">
										<div className="lp-service-tile-box lp-biz-box">
											<FlatIcon name={item.iconKey} size={38} />
											{item.badge ? <span className="lp-tile-pill lp-tile-pill-accent">{item.badge}</span> : null}
										</div>
										<span className="lp-service-tile-label">{item.label}</span>
									</Link>
								))}
							</div>
						</div>
					</div>

					<div className="lp-hub-right">
						<div
							className="lp-banner"
							onMouseEnter={() => setPaused(true)}
							onMouseLeave={() => setPaused(false)}
							onFocus={() => setPaused(true)}
							onBlur={() => setPaused(false)}
							aria-roledescription="carousel"
							aria-label="Featured Growthoton services"
						>
							<img
								key={activeSlide.image}
								src={activeSlide.image}
								alt={activeSlide.alt}
								className="lp-banner-img"
								fetchPriority="high"
							/>
							<div className="lp-banner-scrim" aria-hidden="true" />
							<div className="lp-banner-content">
								<h2 className="lp-display lp-banner-title">{activeSlide.title}</h2>
								<Link href={activeSlide.href} className="lp-banner-link">
									<span>{activeSlide.cta}</span>
									<ArrowRight size={15} aria-hidden="true" />
								</Link>
							</div>

							<div className="lp-banner-dots" role="tablist" aria-label="Choose slide">
								{BANNER_SLIDES.map((s, idx) => (
									<button
										key={s.tag}
										type="button"
										role="tab"
										aria-selected={idx === slideIdx}
										aria-label={`Slide ${idx + 1}: ${s.title}`}
										className={`lp-banner-dot${idx === slideIdx ? ' is-active' : ''}`}
										onClick={() => setSlideIdx(idx)}
									/>
								))}
							</div>
						</div>

						<div className="lp-promises">
							<div className="lp-promises-head">
								<span className="lp-promises-badge" aria-hidden="true">
									<ShieldCheck size={20} strokeWidth={2.1} />
								</span>
								<h2>Our promises</h2>
							</div>
							<ul className="lp-promises-list">
								{PROMISES.map((item) => (
									<li key={item}>
										<Check size={17} strokeWidth={2.4} aria-hidden="true" />
										<span>{item}</span>
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
