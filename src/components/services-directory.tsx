'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { FlatIcon } from '@/components/flat-icons';
import { getCategoryMeta } from '@/lib/marketplace-meta';

type TradeGroup = 'all' | 'build' | 'interiors' | 'systems' | 'care';

const GROUPS: { id: TradeGroup; label: string }[] = [
	{ id: 'all', label: 'All services' },
	{ id: 'build', label: 'Build & structure' },
	{ id: 'interiors', label: 'Interiors & finishes' },
	{ id: 'systems', label: 'Systems & utilities' },
	{ id: 'care', label: 'Care & protection' },
];

const FALLBACK_CATEGORY_NAMES = [
	'Construction',
	'Interior design',
	'Renovation',
	'Electrical',
	'Plumbing',
	'Painting',
	'Architecture',
	'HVAC',
	'Waterproofing',
	'Home maintenance',
];

type TradeDetails = {
	group: Exclude<TradeGroup, 'all'>;
	groupLabel: string;
	scopes: string[];
};

const TRADE_DETAILS: Record<string, TradeDetails> = {
	construction: {
		group: 'build',
		groupLabel: 'Build & structure',
		scopes: ['Turnkey civil builds', 'Structural framing & foundations', 'Commercial & residential work'],
	},
	architecture: {
		group: 'build',
		groupLabel: 'Build & structure',
		scopes: ['Architectural blueprints', '3D elevations & space planning', 'Municipal plan approvals'],
	},
	renovation: {
		group: 'build',
		groupLabel: 'Build & structure',
		scopes: ['Full home remodeling', 'Kitchen & bathroom upgrades', 'Structural extensions & layouts'],
	},
	'interior design': {
		group: 'interiors',
		groupLabel: 'Interiors & finishes',
		scopes: ['Modular kitchens & wardrobes', 'Residential & office interiors', 'Lighting, furniture & custom finishes'],
	},
	painting: {
		group: 'interiors',
		groupLabel: 'Interiors & finishes',
		scopes: ['Interior & exterior coats', 'Textured walls & wood polish', 'Weatherproof exterior finishes'],
	},
	electrical: {
		group: 'systems',
		groupLabel: 'Systems & utilities',
		scopes: ['Complete home rewiring', 'Distribution panels & load setup', 'Lighting fixtures & safety checks'],
	},
	plumbing: {
		group: 'systems',
		groupLabel: 'Systems & utilities',
		scopes: ['Pipework & sanitary fittings', 'Leak detection & pressure fixes', 'Drainage & water line setups'],
	},
	hvac: {
		group: 'systems',
		groupLabel: 'Systems & utilities',
		scopes: ['Split & central AC installs', 'Ducting & ventilation design', 'Seasonal servicing & repairs'],
	},
	waterproofing: {
		group: 'care',
		groupLabel: 'Care & protection',
		scopes: ['Terrace & roof sealing', 'Basement tanking & damp-proofing', 'Bathroom & wet-area grouting'],
	},
	'home maintenance': {
		group: 'care',
		groupLabel: 'Care & protection',
		scopes: ['Carpentry & fixture repairs', 'Door, lock & hardware servicing', 'Ongoing property upkeep'],
	},
};

function getTradeDetails(name: string): TradeDetails {
	const key = name.trim().toLowerCase();
	const exact = TRADE_DETAILS[key];
	if (exact) return exact;
	const matched = Object.entries(TRADE_DETAILS).find(([k]) => key.includes(k) || k.includes(key))?.[1];
	return (
		matched || {
			group: 'care',
			groupLabel: 'Local trade',
			scopes: ['Verified local specialists', 'Direct scope & quote discussion', 'Residential & commercial projects'],
		}
	);
}

const PROJECT_BUNDLES = [
	{
		tag: 'New build',
		title: 'Ground-up construction & structural work',
		body: 'Coordinate architects, civil contractors, and waterproofing specialists from blueprint to handover.',
		trades: ['Architecture', 'Construction & Civil', 'Waterproofing'],
		image: '/images/hero-contractors.jpg',
		alt: 'Contractors reviewing structural blueprints on site',
		cta: 'Start a build brief',
		href: '/quote',
	},
	{
		tag: 'Remodel',
		title: 'Complete home renovation & interiors',
		body: 'Plan room layouts, modular kitchens, lighting, and final paint finishes with local studios.',
		trades: ['Home Renovation', 'Interior Design', 'Painting'],
		image: '/images/living-room.jpg',
		alt: 'Renovated contemporary living room with warm wood floors',
		cta: 'Plan a renovation',
		href: '/quote',
	},
	{
		tag: 'Upkeep',
		title: 'Essential home systems & maintenance',
		body: 'Find licensed electricians, plumbers, HVAC technicians, and maintenance crews in your area.',
		trades: ['Electrical', 'Plumbing', 'AC & HVAC', 'Maintenance'],
		image: '/images/how-it-works.jpg',
		alt: 'Homeowner reviewing a floor plan and material samples with a specialist',
		cta: 'Find specialists',
		href: '/contractors',
	},
];

const GUARANTEES = [
	'Direct contact with specialists via phone, WhatsApp, or project brief',
	'Clear trade descriptions and service areas on every practice profile',
	'Zero booking commissions, agree scope and pricing directly',
	'Covers residential homes, offices, and commercial build-outs',
];

export function ServicesDirectory() {
	const catQuery = usePocketbaseRecords('categories', { sort: 'sort_order,created', perPage: 30 });
	const conQuery = usePocketbaseRecords('contractors', { perPage: 200 });

	const [activeGroup, setActiveGroup] = useState<TradeGroup>('all');
	const [searchText, setSearchText] = useState('');

	const items = useMemo(() => {
		const countByCat = new Map<string, number>();
		for (const c of conQuery.records) {
			if (c.category) {
				countByCat.set(c.category, (countByCat.get(c.category) || 0) + 1);
			}
		}

		const dbCats = catQuery.records
			.filter((c) => c.visible !== false)
			.sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));

		if (dbCats.length > 0) {
			return dbCats.map((c) => ({
				id: c.id,
				name: c.name,
				meta: getCategoryMeta(c.name, c.description, c.icon),
				details: getTradeDetails(c.name),
				count: countByCat.get(c.id) || 0,
				href: `/contractors?category=${c.id}`,
			}));
		}

		return FALLBACK_CATEGORY_NAMES.map((name) => ({
			id: name.toLowerCase().replace(/\s+/g, '-'),
			name,
			meta: getCategoryMeta(name),
			details: getTradeDetails(name),
			count: 0,
			href: `/contractors?q=${encodeURIComponent(name)}`,
		}));
	}, [catQuery.records, conQuery.records]);

	const filtered = useMemo(() => {
		const q = searchText.trim().toLowerCase();
		return items.filter((item) => {
			if (activeGroup !== 'all' && item.details.group !== activeGroup) return false;
			if (!q) return true;
			const haystack = [
				item.name,
				item.meta.displayName,
				item.meta.description,
				item.details.groupLabel,
				...item.details.scopes,
			]
				.join(' ')
				.toLowerCase();
			return haystack.includes(q);
		});
	}, [items, activeGroup, searchText]);

	const groupCounts = useMemo(() => {
		const map: Record<TradeGroup, number> = { all: items.length, build: 0, interiors: 0, systems: 0, care: 0 };
		for (const item of items) {
			map[item.details.group] += 1;
		}
		return map;
	}, [items]);

	return (
		<main className="sp">
			{/* Catalog Header & Filter */}
			<section className="sp-hero" aria-labelledby="sp-hero-title">
				<div className="container">
					<div className="sp-hero-top">
						<div className="sp-hero-copy">
							<h1 id="sp-hero-title" className="sp-display sp-h1">
								Every home &amp; construction trade, clearly&nbsp;scoped.
							</h1>
							<p className="sp-lead">
								Explore all {items.length} service categories and connect directly with vetted local
								specialists.
							</p>
						</div>

						<form method="get" action="/contractors" className="sp-search" role="search">
							<label className="sp-search-field">
								<Search size={16} aria-hidden="true" />
								<span className="sr-only">Filter services or search specialists</span>
								<input
									type="search"
									name="q"
									value={searchText}
									onChange={(e) => setSearchText(e.target.value)}
									placeholder="Filter trades..."
									autoComplete="off"
								/>
								{searchText ? (
									<button
										type="button"
										className="sp-clear-btn"
										aria-label="Clear filter"
										onClick={() => setSearchText('')}
									>
										<X size={15} aria-hidden="true" />
									</button>
								) : null}
							</label>
							<span className="sp-search-divider" aria-hidden="true" />
							<label className="sp-search-field sp-search-loc">
								<MapPin size={16} aria-hidden="true" />
								<span className="sr-only">City or area</span>
								<input name="location" placeholder="Your city" autoComplete="address-level2" />
							</label>
							<button type="submit" className="sp-btn sp-btn-primary sp-search-btn">
								Find specialists
							</button>
						</form>
					</div>

					<div className="sp-tabs" role="tablist" aria-label="Filter services by trade group">
						{GROUPS.map((g) => {
							const active = activeGroup === g.id;
							return (
								<button
									key={g.id}
									type="button"
									role="tab"
									aria-selected={active}
									className={`sp-tab${active ? ' is-active' : ''}`}
									onClick={() => setActiveGroup(g.id)}
								>
									<span>{g.label}</span>
									<span className="sp-tab-count">{groupCounts[g.id]}</span>
								</button>
							);
						})}
					</div>
				</div>
			</section>

			{/* Detailed Service Spec Cards */}
			<section className="sp-catalog" aria-label="Service categories">
				<div className="container">
					{catQuery.error && catQuery.records.length === 0 ? (
						<div className="sp-alert" role="status">
							<span>Showing standard trade catalog while live categories reconnect.</span>
							<button type="button" onClick={() => void catQuery.reload()}>
								Retry
							</button>
						</div>
					) : null}

					{filtered.length === 0 ? (
						<div className="sp-empty">
							<h2>No trade matched &ldquo;{searchText}&rdquo;</h2>
							<p>Try another keyword, reset your filters, or send us your custom project brief.</p>
							<div className="sp-empty-actions">
								<button
									type="button"
									className="sp-btn sp-btn-ghost"
									onClick={() => {
										setSearchText('');
										setActiveGroup('all');
									}}
								>
									Reset filters
								</button>
								<Link href="/quote" className="sp-btn sp-btn-primary">
									Send a project brief
								</Link>
							</div>
						</div>
					) : (
						<div className="sp-grid">
							{filtered.map((item) => (
								<article key={item.id} className="sp-card">
									<div className="sp-card-top">
										<span className="sp-card-icon" aria-hidden="true">
											<FlatIcon name={item.meta.iconName || item.name} size={28} />
										</span>
										<div className="sp-card-pills">
											<span className="sp-pill-group">{item.details.groupLabel}</span>
											{item.count > 0 ? (
												<span className="sp-pill-live">
													{item.count} {item.count === 1 ? 'specialist' : 'specialists'}
												</span>
											) : null}
										</div>
									</div>

									<h2 className="sp-display sp-card-title">{item.meta.displayName}</h2>
									<p className="sp-card-desc">{item.meta.description}</p>

									<ul className="sp-card-scopes">
										{item.details.scopes.map((scope) => (
											<li key={scope}>
												<Check size={14} strokeWidth={2.3} aria-hidden="true" />
												<span>{scope}</span>
											</li>
										))}
									</ul>

									<div className="sp-card-foot">
										<Link href={item.href} className="sp-card-primary">
											<span>Browse specialists</span>
											<ArrowUpRight size={15} aria-hidden="true" />
										</Link>
										<Link
											href={`/quote?service=${encodeURIComponent(item.meta.displayName)}`}
											className="sp-card-secondary"
										>
											Request quote
										</Link>
									</div>
								</article>
							))}
							{filtered.length % 3 === 1 && (
								<article className="sp-card sp-card-custom">
									<span className="sp-custom-tag">Custom scope</span>
									<h2 className="sp-display sp-custom-title">
										Need a specialized trade or multi-room project?
									</h2>
									<p className="sp-custom-desc">
										Tell us what you are building, repairing, or remodeling and we will connect you
										with matching specialists in your city.
									</p>
									<div className="sp-custom-actions">
										<Link href="/quote" className="sp-btn sp-btn-primary">
											Send a project brief
										</Link>
										<Link href="/contractors" className="sp-btn sp-btn-ghost">
											Browse directory
										</Link>
									</div>
								</article>
							)}
						</div>
					)}
				</div>
			</section>

			{/* Multi-Trade Project Bundles */}
			<section className="sp-bundles" aria-labelledby="sp-bundles-title">
				<div className="container">
					<div className="sp-bundles-head">
						<div>
							<h2 id="sp-bundles-title" className="sp-display sp-h2">
								Planning a bigger project? Combine trades in one&nbsp;brief.
							</h2>
							<p className="sp-lead">
								Coordinate multiple specialists across architecture, remodeling, and home systems.
							</p>
						</div>
						<Link href="/quote" className="sp-btn sp-btn-primary">
							Request a custom quote
						</Link>
					</div>

					<div className="sp-bundle-grid">
						{PROJECT_BUNDLES.map((b) => (
							<article key={b.tag} className="sp-bundle-card">
								<div className="sp-bundle-media">
									<img src={b.image} alt={b.alt} loading="lazy" />
								</div>
								<div className="sp-bundle-body">
									<span className="sp-bundle-tag">{b.tag}</span>
									<h3 className="sp-display sp-bundle-title">{b.title}</h3>
									<p className="sp-bundle-desc">{b.body}</p>
									<div className="sp-bundle-chips">
										{b.trades.map((tr) => (
											<span key={tr}>{tr}</span>
										))}
									</div>
									<Link href={b.href} className="sp-bundle-link">
										<span>{b.cta}</span>
										<ArrowUpRight size={15} aria-hidden="true" />
									</Link>
								</div>
							</article>
						))}
					</div>
				</div>
			</section>

			{/* Trust Guarantees + Trade Practice Spotlight */}
			<section className="sp-trust" aria-labelledby="sp-trust-title">
				<div className="container sp-trust-grid">
					<div className="sp-guarantees">
						<div className="sp-guarantees-head">
							<span className="sp-shield" aria-hidden="true">
								<ShieldCheck size={20} strokeWidth={2} />
							</span>
							<h2 id="sp-trust-title" className="sp-display sp-h3">
								Built for straightforward hiring
							</h2>
						</div>
						<p className="sp-trust-lead">
							Compare local specialists on your own terms without locked phone numbers or hidden referral
							markups.
						</p>
						<ul className="sp-guarantees-list">
							{GUARANTEES.map((g) => (
								<li key={g}>
									<Check size={16} strokeWidth={2.3} aria-hidden="true" />
									<span>{g}</span>
								</li>
							))}
						</ul>
					</div>

					<div className="sp-pro-card">
						<div className="sp-pro-media">
							<img
								src="/images/digital-marketing.jpg"
								alt="Contractor marketing analytics on a laptop"
								loading="lazy"
							/>
						</div>
						<div className="sp-pro-body">
							<span className="sp-pro-kicker">For contractors &amp; studios</span>
							<h3 className="sp-display sp-pro-title">
								Offer one of these trades? List your practice &amp; grow online.
							</h3>
							<p>
								Create a public profile in our directory and scale local inquiries with Meta Ads, Google
								Ads, and Local SEO.
							</p>
							<div className="sp-pro-actions">
								<Link href="/register" className="sp-btn sp-btn-primary">
									List your practice
								</Link>
								<Link href="/marketing" className="sp-btn sp-btn-ghost">
									Marketing services
								</Link>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Closing CTA */}
			<section className="sp-cta" aria-labelledby="sp-cta-title">
				<div className="container">
					<div className="sp-cta-card">
						<div className="sp-cta-copy">
							<h2 id="sp-cta-title" className="sp-display sp-cta-title">
								Not sure which trade to start&nbsp;with?
							</h2>
							<p className="sp-cta-lead">
								Share a short brief about your project and city. We will connect you with the right
								specialists.
							</p>
						</div>
						<div className="sp-cta-actions">
							<Link href="/quote" className="sp-btn sp-btn-primary">
								Start a project brief
							</Link>
							<Link href="/contractors" className="sp-btn sp-btn-ghost">
								Browse all specialists
							</Link>
						</div>
					</div>
				</div>
			</section>
		</main>
	);
}
