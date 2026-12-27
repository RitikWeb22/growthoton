'use client';

import { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { FlatIcon } from '@/components/flat-icons';
import { InquiryForm } from '@/components/inquiry-form';
import { MARKETING_SERVICES } from '@/lib/marketplace-meta';

const THREAD_ROWS = [
	{
		id: 'meta-ads',
		chip: '01 · Paid Social',
		title: 'Meta Ads.',
		body: 'Turn real site photos, before-and-after reels, and finished interiors into targeted Facebook & Instagram campaigns for local homeowners.',
		linkText: 'Request Meta Ads',
		href: '/marketing?service=Meta%20Ads%20Management#marketing-form',
		img: '/images/mossline-interior.jpg',
		alt: 'Minimalist interior showcase for Meta Ads',
		flip: false,
	},
	{
		id: 'google-ads',
		chip: '02 · Search Intent',
		title: 'Google Ads.',
		body: 'Capture homeowners actively searching for contractors, modular kitchens, aluminium windows, or waterproofing in your target PIN codes.',
		linkText: 'Request Google Ads',
		href: '/marketing?service=Google%20Ads%20Management#marketing-form',
		img: '/images/kw-cobalt-arch.jpg',
		alt: 'Modern glass facade architecture for Google Ads',
		flip: true,
	},
	{
		id: 'local-seo',
		chip: '03 · Map Visibility',
		title: 'Local SEO.',
		body: 'Rank higher in Google Business Profile map results with city-focused service pages, citations, and verified project portfolios.',
		linkText: 'Request Local SEO',
		href: '/marketing?service=Local%20SEO#marketing-form',
		img: '/images/mossline-hero.jpg',
		alt: 'Completed architectural residence for Local SEO',
		flip: false,
	},
	{
		id: 'websites',
		chip: '04 · Conversion',
		title: 'Websites & Funnels.',
		body: 'Fast, mobile-first contractor websites with guided quote forms and WhatsApp routing built to turn visitors into booked site visits.',
		linkText: 'Request Website Build',
		href: '/marketing?service=Website%20Development#marketing-form',
		img: '/images/digital-marketing.jpg',
		alt: 'Marketing dashboard beside architectural samples',
		flip: true,
	},
];

const CONSULTATION_STEPS = [
	'We review your trade, target cities, and current online presence',
	'We map out the highest-intent channels (Google Ads, Meta Ads, or Local SEO)',
	'You get a clear action plan and budget recommendation with zero obligation',
];

function clamp(v: number, min = 0, max = 1): number {
	return v < min ? min : v > max ? max : v;
}

export function MarketingKnitwear({ defaultService = '' }: { defaultService?: string }) {
	const rootRef = useRef<HTMLElement | null>(null);
	const storyRef = useRef<HTMLElement | null>(null);
	const railRef = useRef<HTMLDivElement | null>(null);
	const ballRef = useRef<SVGSVGElement | null>(null);
	const yarnSvgRef = useRef<SVGSVGElement | null>(null);
	const yarnPathRef = useRef<SVGPathElement | null>(null);
	const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);

	const rebuildThread = useCallback(() => {
		const sec = storyRef.current;
		const svg = yarnSvgRef.current;
		const path = yarnPathRef.current;
		if (!sec || !svg || !path) return;

		const secRect = sec.getBoundingClientRect();
		const W = secRect.width;
		const H = secRect.height;
		svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

		const strokeW = Math.max(5, W * 0.006);
		path.style.strokeWidth = `${strokeW}px`;

		const isMobile = W <= 820;
		const startX = isMobile ? W - 10 : W - 26;

		const pts: [number, number][] = [[startX, 0]];
		mediaRefs.current.forEach((el) => {
			if (!el) return;
			const r = el.getBoundingClientRect();
			pts.push([r.left - secRect.left + r.width / 2, r.top - secRect.top + r.height / 2]);
		});
		pts.push([startX, H]);

		let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
		for (let i = 1; i < pts.length; i++) {
			const [x0, y0] = pts[i - 1];
			const [x, y] = pts[i];
			const m = (y - y0) * 0.55;
			d += ` C ${x0.toFixed(1)} ${(y0 + m).toFixed(1)}, ${x.toFixed(1)} ${(y - m).toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
		}
		path.setAttribute('d', d);
		const len = path.getTotalLength();
		path.style.strokeDasharray = `${len}`;
		path.style.strokeDashoffset = `${len}`;
	}, []);

	useEffect(() => {
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		rebuildThread();
		window.addEventListener('resize', rebuildThread);
		window.addEventListener('load', rebuildThread);
		document.fonts?.ready?.then(rebuildThread);

		let raf = 0;
		const loop = () => {
			const vh = Math.max(1, window.innerHeight);
			const totalScroll = Math.max(1, document.documentElement.scrollHeight - vh);
			const p = clamp(window.scrollY / totalScroll);

			if (railRef.current && ballRef.current) {
				const railH = railRef.current.clientHeight || 220;
				ballRef.current.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
				railRef.current.classList.toggle('is-hidden', p > 0.94);
			}

			const sec = storyRef.current;
			const path = yarnPathRef.current;
			if (sec && path) {
				const rect = sec.getBoundingClientRect();
				const len = path.getTotalLength();
				const reveal = reduced
					? 1
					: clamp((vh * 0.72 - rect.top) / Math.max(1, rect.height));
				path.style.strokeDashoffset = `${(len * (1 - reveal)).toFixed(1)}`;
			}

			raf = requestAnimationFrame(loop);
		};

		raf = requestAnimationFrame(loop);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', rebuildThread);
			window.removeEventListener('load', rebuildThread);
		};
	}, [rebuildThread]);

	return (
		<main className="mkk" ref={rootRef}>
			{/* Right-edge Mossline lime progress rail */}
			<div className="mkk-rail" ref={railRef} aria-hidden="true">
				<div className="mkk-rail-line" />
				<svg ref={ballRef} className="mkk-rail-ball" viewBox="0 0 24 24" fill="none">
					<circle cx="12" cy="12" r="10.5" fill="#c6f35c" stroke="#10291a" strokeWidth="1.2" />
					<path d="M4 9c5-2 11-1 16 4" stroke="#4f8a12" strokeWidth="1.3" strokeLinecap="round" />
					<path d="M3 14c6-1 12 1 17 5" stroke="#4f8a12" strokeWidth="1.3" strokeLinecap="round" />
					<path d="M9 3c2 6 1 12-4 17" stroke="#4f8a12" strokeWidth="1.3" strokeLinecap="round" />
					<path d="M16 4c-1 6-2 12-6 18" stroke="#4f8a12" strokeWidth="1.3" strokeLinecap="round" />
				</svg>
			</div>

			{/* Hero */}
			<section className="mkk-hero" aria-labelledby="mkk-hero-title">
				<div>
					<span className="mkk-chip">Digital marketing for trades</span>
					<h1 id="mkk-hero-title" className="mkk-hero-h1">
						<span className="mkk-ln">
							<span>It starts with</span>
						</span>
						<span className="mkk-ln">
							<span>one campaign.</span>
						</span>
					</h1>
					<p className="mkk-hero-sub">
						Meta Ads, Google Ads, Local SEO, and fast quote funnels built specifically for contractors,
						interior studios, and local trade specialists.
					</p>
					<div className="mkk-hero-actions">
						<Link href="#marketing-form" className="mkk-btn">
							Request a growth plan
						</Link>
						<a href="#mkk-channels" className="mkk-more">
							Explore all 8 services
						</a>
					</div>
				</div>

				<div className="mkk-hero-media">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src="/images/digital-marketing.jpg"
						alt="Contractor growth dashboard with local analytics"
					/>
				</div>
			</section>

			{/* Knitwear Story Rows with Self-Drawing Lime Thread */}
			<section className="mkk-story" ref={storyRef} aria-label="Core growth channels">
				<svg className="mkk-yarn" ref={yarnSvgRef} aria-hidden="true">
					<path ref={yarnPathRef} d="" />
				</svg>

				<div className="mkk-story-inner">
					<span className="mkk-chip">How we scale trades</span>
					<h2 className="mkk-story-head">
						Four pillars.
						<br />
						One steady pipeline.
					</h2>

					{THREAD_ROWS.map((row, idx) => (
						<article key={row.id} className={`mkk-row${row.flip ? ' is-flip' : ''}`}>
							<div
								className="mkk-row-media"
								ref={(el) => {
									mediaRefs.current[idx] = el;
								}}
							>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={row.img} alt={row.alt} loading="lazy" />
							</div>
							<div className="mkk-row-copy">
								<span className="mkk-chip">{row.chip}</span>
								<h3>{row.title}</h3>
								<p>{row.body}</p>
								<Link href={row.href} className="mkk-more">
									{row.linkText}
								</Link>
							</div>
						</article>
					))}
				</div>
			</section>

			{/* All 8 Marketing Services — Mossline Editorial Index */}
			<section id="mkk-channels" className="mkk-grid-sec" aria-labelledby="mkk-channels-title">
				<div className="mkk-grid-inner">
					<div className="mkk-grid-head">
						<div>
							<span className="mkk-chip">Full catalog</span>
							<h2 id="mkk-channels-title">Eight growth channels built for trade practices.</h2>
						</div>
						<p className="mkk-grid-sub">
							Choose one channel or combine ads, SEO, and conversion funnels into a single local growth
							system.
						</p>
					</div>

					<div className="mkk-ledger" role="list">
						{MARKETING_SERVICES.map((service, idx) => (
							<Link
								key={service.id}
								role="listitem"
								href={`/marketing?service=${encodeURIComponent(service.title)}#marketing-form`}
								className="mkk-ledger-row"
							>
								<span className="mkk-ledger-idx">
									{String(idx + 1).padStart(2, '0')}
								</span>
								<div className="mkk-ledger-main">
									<span className="mkk-ledger-icon" aria-hidden="true">
										<FlatIcon name={service.id} size={20} />
									</span>
									<div>
										<h3>{service.title}</h3>
										<p>{service.description}</p>
									</div>
								</div>
								<span className="mkk-ledger-outcome">{service.outcome}</span>
								<span className="mkk-ledger-arrow" aria-hidden="true">
									<ArrowUpRight size={17} />
								</span>
							</Link>
						))}
					</div>
				</div>
			</section>

			{/* Consultation Form Section */}
			<section id="marketing-form" className="mkk-consult" aria-labelledby="mkk-consult-title">
				<div className="mkk-consult-box">
					<div className="mkk-consult-copy">
						<span className="mkk-chip">Free consultation</span>
						<h2 id="mkk-consult-title">Ready to win more local projects?</h2>
						<p>
							Tell us about your practice, city, and goals. Our team will follow up with a practical
							marketing plan tailored to your trade.
						</p>
						<ul className="mkk-consult-list">
							{CONSULTATION_STEPS.map((item) => (
								<li key={item}>
									<Check size={15} strokeWidth={2.4} aria-hidden="true" />
									<span>{item}</span>
								</li>
							))}
						</ul>
					</div>

					<div className="mkk-consult-form">
						<InquiryForm kind="marketing_leads" defaultService={defaultService} />
					</div>
				</div>
			</section>
		</main>
	);
}
