'use client';

import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, MapPin, X } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { getMediaUrl } from '@/lib/marketplace-meta';
import {
	HOMEPAGE_CONFIG_CONTENT_KEY,
	parseHomepageConfig,
} from '@/lib/homepage-config';

const VISION_LINES = [
	['From', 'Directory', 'Chaos', 'to'],
	['Vetted,', 'Local'],
	['Project', 'Execution'],
];

const ACCT_WORDS =
	'Our requirement-matching flow turns scattered phone calls into structured, scoped project leads — so you connect with specialists who actually serve your PIN code.'.split(
		' ',
	);

const HOTSPOTS = [
	{
		id: 'int',
		label: 'Interior Work',
		value: '7-step scope',
		left: '12%',
		top: '58%',
		origin: '16% 62%',
		panelSide: 'right' as const,
		query: 'Interior',
		keywords: ['interior', 'kitchen', 'wardrobe', 'renovation', 'decor'],
	},
	{
		id: 'alu',
		label: 'Aluminium & Glass',
		value: 'Custom & UPVC',
		left: '34%',
		top: '42%',
		origin: '40% 45%',
		panelSide: 'right' as const,
		query: 'Aluminium',
		keywords: ['aluminium', 'glass', 'window', 'upvc', 'partition', 'facade'],
	},
	{
		id: 'fab',
		label: 'Fabrication',
		value: 'MS & SS grades',
		left: '68%',
		top: '65%',
		origin: '72% 66%',
		panelSide: 'left' as const,
		query: 'Fabrication',
		keywords: ['fabrication', 'steel', 'gate', 'grill', 'civil', 'construction'],
	},
	{
		id: 'wat',
		label: 'Waterproofing',
		value: 'Leak & terrace',
		left: '80%',
		top: '46%',
		origin: '82% 48%',
		panelSide: 'left' as const,
		query: 'Waterproofing',
		keywords: ['waterproofing', 'leak', 'seepage', 'damp', 'terrace', 'plumbing'],
	},
];

const FEATURES = [
	{ idx: '01', label: 'Verified local specialists' },
	{ idx: '02', label: 'PIN code & trade matching' },
	{ idx: '03', label: 'One-question-per-screen intake' },
	{ idx: '04', label: 'Project photo attachments' },
	{ idx: '05', label: 'Built for homeowners & trades' },
];

const MARQUEE_TRADES = [
	{ idx: '01', name: 'Interior Work', href: '/contractors?q=Interior' },
	{ idx: '02', name: 'Aluminium & Glass Work', href: '/contractors?q=Aluminium' },
	{ idx: '03', name: 'Fabrication Work', href: '/contractors?q=Fabrication' },
	{ idx: '04', name: 'Carpentry Work', href: '/contractors?q=Carpentry' },
	{ idx: '05', name: 'Waterproofing Work', href: '/contractors?q=Waterproofing' },
	{ idx: '06', name: 'Construction & Civil', href: '/contractors?q=Construction' },
	{ idx: '07', name: 'Home Renovation', href: '/contractors?q=Renovation' },
	{ idx: '08', name: 'Electrical Services', href: '/contractors?q=Electrical' },
	{ idx: '09', name: 'Plumbing Services', href: '/contractors?q=Plumbing' },
	{ idx: '10', name: 'Painting Services', href: '/contractors?q=Painting' },
];

const SOLUTION_CARDS = [
	{
		tag: '[Interior & Carpentry]',
		title: 'Interiors, kitchens\n& custom woodwork',
		body: 'Connect with interior studios and carpenters scoped by property size, style, material preference, and budget.',
		image: '/images/mossline-interior.jpg',
		pos: 'center center',
		href: '/services',
	},
	{
		tag: '[Aluminium & Fabrication]',
		title: 'Glass facades, windows\n& steel structures',
		body: 'Find fabricators and glazing teams for main gates, railings, UPVC windows, safety grills, and commercial sheds.',
		image: '/images/kw-cobalt-arch.jpg',
		pos: 'center center',
		href: '/contractors',
	},
	{
		tag: '[Waterproofing & Protection]',
		title: 'Terrace sealing\n& seepage control',
		body: 'Stop dampness and roof leakage with verified waterproofing specialists covering balconies, bathrooms, and basements.',
		image: '/images/mossline-hero.jpg',
		pos: 'center center',
		href: '/contractors?q=Waterproofing',
	},
];

const SERVED_VOICES = [
	{
		quote: 'We submitted our interior and wardrobe requirements with our PIN code and got connected with two verified studios the same day.',
		name: 'Rohan Mehta',
		role: 'Homeowner · South Delhi',
		tag: 'Interior Work',
	},
	{
		quote: 'The structured project brief saves hours. Instead of cold inquiries, we receive property size, material preference, and photos upfront.',
		name: 'Ananya Verma',
		role: 'Interior Contractor · Gurugram',
		tag: 'Verified Partner',
	},
	{
		quote: 'Finding a reliable waterproofing specialist for our terrace used to take weeks. The guided form matched us within hours.',
		name: 'Vikram Kulkarni',
		role: 'Property Owner · Pune',
		tag: 'Waterproofing',
	},
];

const TRUST_STATS = [
	{ target: 1200, suffix: '+', label: 'Happy customers matched' },
	{ target: 150, suffix: '+', label: 'Contractors served' },
	{ target: 12, suffix: '+', label: 'Cities covered' },
	{ target: 98, suffix: '%', label: 'Direct response rate' },
];

const STATS = [
	{ target: 5, suffix: '', label: 'Core requirement forms' },
	{ target: 35, suffix: '+', label: 'Scoped trade questions' },
	{ target: 10, suffix: '', label: 'Service categories' },
	{ target: 100, suffix: '%', label: 'Direct contractor access' },
];

function clamp(v: number, min = 0, max = 1): number {
	return v < min ? min : v > max ? max : v;
}

function seg(p: number, a: number, b: number): number {
	return clamp((p - a) / (b - a));
}

function ease(t: number): number {
	return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function MosslineHome() {
	const storyRef = useRef<HTMLElement | null>(null);
	const camRef = useRef<HTMLDivElement | null>(null);
	const heroImgRef = useRef<HTMLImageElement | null>(null);
	const interiorImgRef = useRef<HTMLImageElement | null>(null);
	const fogRef = useRef<HTMLDivElement | null>(null);

	const l0Ref = useRef<HTMLDivElement | null>(null);
	const l1Ref = useRef<HTMLDivElement | null>(null);
	const l2Ref = useRef<HTMLDivElement | null>(null);
	const l3Ref = useRef<HTMLDivElement | null>(null);
	const l4Ref = useRef<HTMLDivElement | null>(null);

	const heroCopyRef = useRef<HTMLDivElement | null>(null);
	const hudRef = useRef<HTMLDivElement | null>(null);
	const captionRef = useRef<HTMLDivElement | null>(null);
	const hintRef = useRef<HTMLDivElement | null>(null);

	const visionChipRef = useRef<HTMLSpanElement | null>(null);
	const visionSubRef = useRef<HTMLParagraphElement | null>(null);
	const visionWordRefs = useRef<(HTMLSpanElement | null)[]>([]);

	const acctWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
	const hotspotRefs = useRef<(HTMLButtonElement | null)[]>([]);

	const credRef = useRef<HTMLDivElement | null>(null);
	const glassCardRef = useRef<HTMLDivElement | null>(null);
	const sparkRef = useRef<SVGPolylineElement | null>(null);
	const featRowRefs = useRef<(HTMLButtonElement | null)[]>([]);
	const progBarRef = useRef<HTMLElement | null>(null);
	const solRef = useRef<HTMLElement | null>(null);
	const kwSecRef = useRef<HTMLElement | null>(null);
	const kwSvgRef = useRef<SVGSVGElement | null>(null);
	const kwPathRef = useRef<SVGPathElement | null>(null);
	const kwRowMediaRefs = useRef<(HTMLDivElement | null)[]>([]);

	const [cardCount, setCardCount] = useState(0);
	const lastCardCount = useRef(0);
	const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
	const activeHotspotRef = useRef<string | null>(null);
	activeHotspotRef.current = activeHotspot;
	const [activeFeat, setActiveFeat] = useState<number>(0);
	const [activeVoice, setActiveVoice] = useState<number>(0);

	const trustSecRef = useRef<HTMLElement | null>(null);
	const [trustStarted, setTrustStarted] = useState(false);
	const [trustValues, setTrustValues] = useState<number[]>(() => TRUST_STATS.map(() => 0));

	useEffect(() => {
		if (trustStarted || !trustSecRef.current) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					setTrustStarted(true);
					observer.disconnect();
				}
			},
			{ threshold: 0.2 },
		);
		observer.observe(trustSecRef.current);
		return () => observer.disconnect();
	}, [trustStarted]);

	const contractorsQuery = usePocketbaseRecords('contractors', { perPage: 100 });
	const contentQuery = usePocketbaseRecords('content', { perPage: 50 });

	const homeConfig = useMemo(() => {
		const rec = contentQuery.records.find((r) => r.key === HOMEPAGE_CONFIG_CONTENT_KEY);
		return parseHomepageConfig(rec?.body ? String(rec.body) : null);
	}, [contentQuery.records]);

	const activeTrustStats = homeConfig.trustStats;
	const activeReviews = homeConfig.reviews;
	const safeActiveVoice = activeVoice < activeReviews.length ? activeVoice : 0;

	useEffect(() => {
		if (!trustStarted) return;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			setTrustValues(activeTrustStats.map((s) => s.target));
			return;
		}
		const start = performance.now();
		const duration = 1600;
		let raf = 0;
		const tick = (now: number) => {
			const t = clamp((now - start) / duration);
			const e = ease(t);
			setTrustValues(activeTrustStats.map((s) => Math.round(s.target * e)));
			if (t < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [trustStarted, activeTrustStats]);

	const publishedContractors = useMemo(
		() =>
			contractorsQuery.records
				.filter((c) => c.published !== false)
				.sort((a, b) => {
					const scoreA = (a.featured ? 4 : 0) + (a.verified ? 2 : 0) + (Array.isArray(a.portfolio) && a.portfolio.length > 0 ? 1 : 0);
					const scoreB = (b.featured ? 4 : 0) + (b.verified ? 2 : 0) + (Array.isArray(b.portfolio) && b.portfolio.length > 0 ? 1 : 0);
					return scoreB - scoreA;
				}),
		[contractorsQuery.records],
	);

	const showcaseContractors = useMemo(() => {
		const chosenIds = homeConfig.featuredContractorIds;
		if (chosenIds.length > 0) {
			const byId = new Map(publishedContractors.map((c) => [c.id, c]));
			const ordered = chosenIds.map((id) => byId.get(id)).filter(Boolean) as typeof publishedContractors;
			if (ordered.length > 0) {
				return ordered.slice(0, homeConfig.maxContractors);
			}
		}
		return publishedContractors.slice(0, homeConfig.maxContractors);
	}, [publishedContractors, homeConfig.featuredContractorIds, homeConfig.maxContractors]);

	const workGallery = useMemo(() => {
		if (!homeConfig.showPortfolioGallery || homeConfig.maxWorkPhotos <= 0) return [];
		const items: { url: string; contractorName: string; category: string; href: string }[] = [];
		const source = showcaseContractors.length > 0 ? showcaseContractors : publishedContractors;
		for (const c of source) {
			const imgs = Array.isArray(c.portfolio) ? c.portfolio : [];
			let taken = 0;
			for (const img of imgs) {
				if (taken >= homeConfig.maxPhotosPerContractor) break;
				const url = getMediaUrl(img);
				if (url) {
					items.push({
						url,
						contractorName: String(c.name || 'Specialist'),
						category: String(c.expand?.category?.name || 'Local trade'),
						href: `/contractors/${c.slug || c.id}`,
					});
					taken++;
				}
				if (items.length >= homeConfig.maxWorkPhotos) return items;
			}
		}
		return items;
	}, [showcaseContractors, publishedContractors, homeConfig.showPortfolioGallery, homeConfig.maxWorkPhotos, homeConfig.maxPhotosPerContractor]);
	const activeHsObj = useMemo(
		() => HOTSPOTS.find((h) => h.id === activeHotspot) || null,
		[activeHotspot],
	);

	const matchedContractors = useMemo(() => {
		if (!activeHsObj) return [];
		const all = contractorsQuery.records.filter((c) => c.published !== false);
		const matches = all.filter((c) => {
			const hay = `${String(c.expand?.category?.name || '')} ${String(c.services_offered || '')} ${String(c.name || '')}`.toLowerCase();
			return activeHsObj.keywords.some((kw) => hay.includes(kw));
		});
		return (matches.length > 0 ? matches : all).slice(0, 3);
	}, [activeHsObj, contractorsQuery.records]);

	useEffect(() => {
		if (!activeHotspot) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setActiveHotspot(null);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [activeHotspot]);

	const [statsStarted, setStatsStarted] = useState(false);
	const [statValues, setStatValues] = useState<number[]>(() => STATS.map(() => 0));

	useEffect(() => {
		if (statsStarted || !solRef.current) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					setStatsStarted(true);
					observer.disconnect();
				}
			},
			{ threshold: 0.2 },
		);
		observer.observe(solRef.current);
		return () => observer.disconnect();
	}, [statsStarted]);

	useEffect(() => {
		if (!statsStarted) return;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			setStatValues(STATS.map((s) => s.target));
			return;
		}
		const start = performance.now();
		const duration = 1400;
		let raf = 0;
		const tick = (now: number) => {
			const t = clamp((now - start) / duration);
			const e = ease(t);
			setStatValues(STATS.map((s) => Math.round(s.target * e)));
			if (t < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [statsStarted]);

	useEffect(() => {
		const story = storyRef.current;
		if (!story) return;

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const sparkEl = sparkRef.current;
		let sparkLen = 260;
		if (sparkEl && typeof sparkEl.getTotalLength === 'function') {
			sparkLen = sparkEl.getTotalLength();
			sparkEl.style.strokeDasharray = String(sparkLen);
			sparkEl.style.strokeDashoffset = String(sparkLen);
		}

		let sp = 0;
		let mx = 0;
		let my = 0;
		let sx = 0;
		let sy = 0;
		let lastTime = performance.now();
		let raf = 0;

		const onPointerMove = (e: PointerEvent) => {
			if (reduced) return;
			mx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
			my = e.clientY / Math.max(1, window.innerHeight) - 0.5;
		};
		window.addEventListener('pointermove', onPointerMove, { passive: true });

		const frame = (now: number) => {
			const dt = Math.min(64, now - lastTime);
			lastTime = now;

			const rect = story.getBoundingClientRect();
			const scrollable = Math.max(1, story.offsetHeight - window.innerHeight);
			const p = clamp(-rect.top / scrollable);

			if (reduced) {
				sp = p;
				sx = 0;
				sy = 0;
			} else {
				const lerpFactor = 1 - Math.pow(0.86, dt / 16.7);
				sp += (p - sp) * lerpFactor;
				if (Math.abs(p - sp) < 0.0002) sp = p;
				sx += (mx - sx) * 0.06;
				sy += (my - sy) * 0.06;
			}

			const vp = ease(seg(sp, 0.04, 0.72));
			const cross = ease(seg(sp, 0.22, 0.42));

			if (camRef.current) {
				const hsFocus = activeHotspotRef.current
					? HOTSPOTS.find((x) => x.id === activeHotspotRef.current)
					: null;
				if (hsFocus) {
					camRef.current.style.transformOrigin = hsFocus.origin;
					camRef.current.style.transition = 'transform 650ms cubic-bezier(0.2, 0.8, 0.2, 1), transform-origin 400ms ease';
					camRef.current.style.transform = 'translate3d(0, 0, 0) scale(1.42)';
				} else {
					camRef.current.style.transition = 'transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1)';
					camRef.current.style.transformOrigin = 'center 54%';
					const zoom = 1 + vp * 0.14;
					const tx = -sx * 18;
					const ty = -sy * 12 + (1 - vp) * window.innerHeight * 0.03;
					camRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${zoom})`;
				}
			}
			if (interiorImgRef.current) {
				interiorImgRef.current.style.opacity = String(cross);
			}
			if (heroImgRef.current) {
				heroImgRef.current.style.opacity = String(1 - cross * 0.2);
			}

			const h = seg(sp, 0.02, 0.13);
			if (l0Ref.current) l0Ref.current.style.visibility = h >= 1 ? 'hidden' : 'visible';
			if (l1Ref.current) l1Ref.current.style.visibility = h >= 1 ? 'hidden' : 'visible';

			if (heroCopyRef.current) {
				heroCopyRef.current.style.transform = `translate3d(${-sx * 10}px, ${-h * 76 - sy * 6}px, 0) scale(${1 + h * 0.1})`;
				heroCopyRef.current.style.filter = `blur(${h * 12}px)`;
				heroCopyRef.current.style.opacity = String(1 - h);
			}
			if (hudRef.current) {
				hudRef.current.style.transform = `translate3d(${sx * 22}px, ${sy * 14 - h * 40}px, 0)`;
				hudRef.current.style.opacity = String(1 - seg(sp, 0.02, 0.09));
			}
			const capFade = String(1 - seg(sp, 0.01, 0.07));
			if (captionRef.current) captionRef.current.style.opacity = capFade;
			if (hintRef.current) hintRef.current.style.opacity = capFade;

			const vIn = seg(sp, 0.15, 0.27);
			const vOut = seg(sp, 0.35, 0.43);
			if (l2Ref.current) {
				l2Ref.current.style.visibility = vIn <= 0 || vOut >= 1 ? 'hidden' : 'visible';
			}
			visionWordRefs.current.forEach((el, i) => {
				if (!el) return;
				const k = clamp(vIn * 1.65 - i * 0.08);
				el.style.transform = `translate3d(0, ${(1 - k) * 28 - vOut * 56}px, 0)`;
				el.style.filter = `blur(${(1 - k) * 11 + vOut * 14}px)`;
				el.style.opacity = String(k * (1 - vOut));
			});
			const vMetaOp = String(clamp(vIn * 2 - 0.5) * (1 - vOut));
			if (visionChipRef.current) {
				visionChipRef.current.style.opacity = vMetaOp;
				visionChipRef.current.style.transform = `translate3d(0, ${-vOut * 44}px, 0)`;
			}
			if (visionSubRef.current) {
				visionSubRef.current.style.opacity = vMetaOp;
				visionSubRef.current.style.transform = `translate3d(0, ${-vOut * 44}px, 0)`;
			}

			const fg = ease(seg(sp, 0.37, 0.48));
			if (fogRef.current) {
				fogRef.current.style.visibility = fg <= 0 ? 'hidden' : 'visible';
				fogRef.current.style.opacity = String(fg);
				fogRef.current.style.transform = `translate3d(${(fg - 1) * 16 + sx * -8}vw, ${sy * -5}px, 0)`;
			}

			const aIn = seg(sp, 0.44, 0.55);
			const aOut = seg(sp, 0.63, 0.69);
			if (l3Ref.current) {
				l3Ref.current.style.visibility = aIn <= 0 || aOut >= 1 ? 'hidden' : 'visible';
			}
			const totalWords = acctWordRefs.current.length || 1;
			acctWordRefs.current.forEach((el, i) => {
				if (!el) return;
				const k = clamp(aIn * 2.2 - (i / totalWords) * 1.2);
				el.style.opacity = String((0.15 + 0.85 * k) * (1 - aOut));
				el.style.filter = `blur(${(1 - k) * 5 + aOut * 9}px)`;
			});
			hotspotRefs.current.forEach((el, i) => {
				if (!el) return;
				const k = seg(sp, 0.48 + i * 0.02, 0.53 + i * 0.02);
				el.style.transform = `translate3d(${sx * -24}px, ${sy * -16}px, 0) scale(${k * (1 - aOut)})`;
			});

			const sIn = seg(sp, 0.7, 0.81);
			const cIn = ease(seg(sp, 0.72, 0.85));
			if (l4Ref.current) {
				l4Ref.current.style.visibility = sIn <= 0 ? 'hidden' : 'visible';
			}
			if (credRef.current) {
				credRef.current.style.opacity = String(sIn);
				credRef.current.style.transform = `translate3d(0, ${(1 - sIn) * 28}px, 0)`;
				credRef.current.style.filter = `blur(${(1 - sIn) * 8}px)`;
			}
			if (glassCardRef.current) {
				glassCardRef.current.style.opacity = String(cIn);
				glassCardRef.current.style.transform = `translate3d(${sx * -12}px, ${(1 - cIn) * 52 + sy * -8}px, 0) perspective(900px) rotateY(${sx * 7}deg) rotateX(${-sy * 7}deg)`;
			}
			const nextCardCount = Math.round(5 * seg(sp, 0.74, 0.88));
			if (nextCardCount !== lastCardCount.current) {
				lastCardCount.current = nextCardCount;
				setCardCount(nextCardCount);
			}
			if (sparkEl) {
				sparkEl.style.strokeDashoffset = String(sparkLen * (1 - seg(sp, 0.75, 0.9)));
			}
			featRowRefs.current.forEach((el, i) => {
				if (!el) return;
				const k = ease(seg(sp, 0.74 + i * 0.025, 0.82 + i * 0.025));
				el.style.opacity = String(k);
				el.style.transform = `translateX(${(1 - k) * 36}px)`;
			});

			if (progBarRef.current) {
				progBarRef.current.style.transform = `scaleX(${sp})`;
			}

			// Self-drawing lime thread & construction marker in Knitwear showcase section
			const kwSec = kwSecRef.current;
			const kwPath = kwPathRef.current;
			if (kwSec && kwPath) {
				const kwRect = kwSec.getBoundingClientRect();
				const len = kwPath.getTotalLength();
				const vh = Math.max(1, window.innerHeight);
				const reveal = reduced
					? 1
					: clamp((vh * 0.72 - kwRect.top) / Math.max(1, kwRect.height));
				kwPath.style.strokeDashoffset = `${(len * (1 - reveal)).toFixed(1)}`;
			}

			raf = requestAnimationFrame(frame);
		};

		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('pointermove', onPointerMove);
		};
	}, []);

	// Rebuild Knitwear lime SVG thread path behind contractor rows
	useEffect(() => {
		const rebuild = () => {
			const sec = kwSecRef.current;
			const svg = kwSvgRef.current;
			const path = kwPathRef.current;
			if (!sec || !svg || !path) return;

			const secRect = sec.getBoundingClientRect();
			const W = secRect.width;
			const H = secRect.height;
			svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
			path.style.strokeWidth = `${Math.max(4, W * 0.0055)}px`;

			const startX = W <= 760 ? W - 12 : W - 28;
			const pts: [number, number][] = [[startX, 0]];
			kwRowMediaRefs.current.forEach((el) => {
				if (!el) return;
				const r = el.getBoundingClientRect();
				pts.push([r.left - secRect.left + r.width / 2, r.top - secRect.top + r.height / 2]);
			});
			pts.push([startX, H]);

			let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
			for (let i = 1; i < pts.length; i++) {
				const [x0, y0] = pts[i - 1];
				const [x, y] = pts[i];
				const m = (y - y0) * 0.52;
				d += ` C ${x0.toFixed(1)} ${(y0 + m).toFixed(1)}, ${x.toFixed(1)} ${(y - m).toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
			}
			path.setAttribute('d', d);
			const len = path.getTotalLength();
			path.style.strokeDasharray = `${len}`;
			path.style.strokeDashoffset = `${len}`;
		};

		const t = window.setTimeout(rebuild, 120);
		window.addEventListener('resize', rebuild);
		return () => {
			window.clearTimeout(t);
			window.removeEventListener('resize', rebuild);
		};
	}, [showcaseContractors.length]);

	function handleCardTilt(e: MouseEvent<HTMLAnchorElement>) {
		const el = e.currentTarget;
		const r = el.getBoundingClientRect();
		const x = (e.clientX - r.left) / r.width - 0.5;
		const y = (e.clientY - r.top) / r.height - 0.5;
		el.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
	}

	function resetCardTilt(e: MouseEvent<HTMLAnchorElement>) {
		e.currentTarget.style.transform = '';
	}

	let visionWordCounter = 0;

	return (
		<main className="ml-page">
			<section id="ml-story" ref={storyRef} aria-label="Growthoton marketplace story">
				<div className="ml-stage">
					<div className="ml-cam" ref={camRef}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							ref={heroImgRef}
							src="/images/mossline-hero.jpg"
							alt="Minimalist modern residence surrounded by misty greenery"
							className="ml-plate ml-plate-hero"
						/>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							ref={interiorImgRef}
							src="/images/mossline-interior.jpg"
							alt="Calm minimalist living space with oak carpentry and aluminium glass windows"
							className="ml-plate ml-plate-interior"
						/>
						<div className="ml-mist" />
					</div>

					<div className="ml-stage-vignette" />

					<div className="ml-fog" ref={fogRef} aria-hidden="true">
						<div className="ml-fog-0" />
						<div className="ml-fog-1" />
						<div className="ml-fog-2" />
					</div>

					<div className="ml-layer" ref={l0Ref}>
						<div className="ml-hero-copy" ref={heroCopyRef}>
							<span className="ml-chip">Home &amp; trade intelligence</span>
							<h1 className="ml-hero-h1">
								<span className="ml-hero-line">
									<span>Build With Verified Pros</span>
								</span>
							</h1>
						</div>
					</div>

					<div className="ml-layer" ref={l1Ref}>
						<div className="ml-hud" ref={hudRef}>
							<div className="ml-hud-frame">
								<span className="ml-hud-cross" aria-hidden="true" />
								<span className="ml-chip">Verified network</span>
								<pre>{`LAT  28.6139° N\nLON  77.2090° E\nPIN  110001+`}</pre>
							</div>
						</div>

						<div className="ml-caption" ref={captionRef}>
							Curated local specialists.
							<br />
							Matched by trade, PIN code,
							<br />
							and verified project scope.
						</div>

						<div className="ml-scroll-hint" ref={hintRef}>
							<span className="ml-scroll-circle" aria-hidden="true">
								↓
							</span>
							<span>Scroll to explore</span>
						</div>
					</div>

					<div className="ml-layer" ref={l2Ref} style={{ visibility: 'hidden' }}>
						<div className="ml-vision">
							<span className="ml-chip" ref={visionChipRef}>
								Our vision
							</span>
							<h2>
								{VISION_LINES.map((line, li) => (
									<span key={li} style={{ display: 'block', marginRight: 0 }}>
										{line.map((word) => {
											const idx = visionWordCounter++;
											return (
												<span
													key={`${li}-${word}`}
													ref={(el) => {
														visionWordRefs.current[idx] = el;
													}}
												>
													{word}
												</span>
											);
										})}
									</span>
								))}
							</h2>
							<p ref={visionSubRef}>
								A structured marketplace for home &amp; construction trades, built for India.
							</p>
						</div>
					</div>

					<div className="ml-layer" ref={l3Ref} style={{ visibility: 'hidden' }}>
						<div className="ml-acct">
							{ACCT_WORDS.map((word, i) => (
								<span
									key={`${word}-${i}`}
									ref={(el) => {
										acctWordRefs.current[i] = el;
									}}
								>
									{word}
								</span>
							))}
						</div>

						{HOTSPOTS.map((hs, i) => {
							const isOn = activeHotspot === hs.id;
							const isDimmed = Boolean(activeHotspot && !isOn);
							return (
								<button
									key={hs.id}
									type="button"
									ref={(el) => {
										hotspotRefs.current[i] = el;
									}}
									className={`ml-hotspot${isOn ? ' on' : ''}${isDimmed ? ' is-dim' : ''}`}
									style={{ left: hs.left, top: hs.top }}
									onClick={() => setActiveHotspot(isOn ? null : hs.id)}
									aria-pressed={isOn}
								>
									<span className="ml-hs-dot" aria-hidden="true" />
									<span className="ml-hs-label">
										<span>{hs.label}</span>
										<em>{hs.value}</em>
									</span>
								</button>
							);
						})}

						{activeHsObj && (
							<div
								className={`ml-hs-drawer is-${activeHsObj.panelSide}`}
								role="dialog"
								aria-label={`${activeHsObj.label} contractors`}
							>
								<div className="ml-hs-drawer-head">
									<div>
										<span className="ml-chip">{activeHsObj.label}</span>
										<h4>Matching specialists</h4>
									</div>
									<button
										type="button"
										className="ml-hs-close"
										onClick={() => setActiveHotspot(null)}
										aria-label="Reset zoom and close panel"
									>
										<X size={15} aria-hidden="true" />
									</button>
								</div>

								<div className="ml-hs-list">
									{matchedContractors.map((c) => (
										<Link
											key={c.id}
											href={`/contractors/${c.slug || c.id}`}
											className="ml-hs-pro"
										>
											<div className="ml-hs-pro-info">
												<div className="ml-hs-pro-name">
													<span>{c.name}</span>
													{c.verified && (
														<CheckCircle2 size={13} className="ml-hs-verified" aria-label="Verified" />
													)}
												</div>
												<div className="ml-hs-pro-meta">
													<MapPin size={11} aria-hidden="true" />
													<span>{c.location || 'India'}</span>
													{c.expand?.category?.name ? ` · ${c.expand.category.name}` : ''}
												</div>
											</div>
											<ArrowUpRight size={15} className="ml-hs-pro-arrow" aria-hidden="true" />
										</Link>
									))}
									{matchedContractors.length === 0 && (
										<p className="ml-hs-empty">Loading matching contractors...</p>
									)}
								</div>

								<div className="ml-hs-drawer-foot">
									<Link href={`/contractors?q=${encodeURIComponent(activeHsObj.query)}`} className="ml-hs-foot-link">
										View all {activeHsObj.label}
									</Link>
									<Link href="/quote" className="ml-hs-foot-cta">
										Get quote ›
									</Link>
								</div>
							</div>
						)}
					</div>

					<div className="ml-layer" ref={l4Ref} style={{ visibility: 'hidden' }}>
						<div className="ml-cred" ref={credRef}>
							<span className="ml-cred-chip">✕ Growthoton Dispatch 01</span>
							<div>Structured matching for every home &amp; commercial job</div>
						</div>

						<div className="ml-card-glass" ref={glassCardRef}>
							<h4>
								Core specialist
								<br />
								matching flows
							</h4>
							<div className="ml-card-note">Live intake · PIN routed</div>
							<div className="ml-card-num">
								<span>{cardCount}</span>
								<small>trades</small>
							</div>
							<span className="ml-card-tag">Exact PIN</span>
							<svg className="ml-card-spark" viewBox="0 0 220 70" fill="none" aria-hidden="true">
								<polyline
									ref={sparkRef}
									points="0,60 30,55 60,57 90,44 120,46 150,30 180,24 214,10"
									stroke="#c6f35c"
									strokeWidth="1.8"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<circle cx="90" cy="44" r="2.6" fill="#ffffff" />
								<circle cx="150" cy="30" r="2.6" fill="#ffffff" />
								<circle cx="214" cy="10" r="3.6" fill="#c6f35c" />
							</svg>
							<div className="ml-card-foot">Q1 · Q2 · Q3 · Q4</div>
						</div>

						<div className="ml-feats">
							{FEATURES.map((f, i) => (
								<button
									key={f.idx}
									type="button"
									ref={(el) => {
										featRowRefs.current[i] = el;
									}}
									className={`ml-feat-row${activeFeat === i ? ' on' : ''}`}
									onClick={() => setActiveFeat(i)}
								>
									<span className="ml-feat-idx">{f.idx}</span>
									<span>{f.label}</span>
									<span className="ml-feat-arrow" aria-hidden="true">
										→
									</span>
								</button>
							))}
						</div>
					</div>

					<div className="ml-prog" aria-hidden="true">
						<i ref={progBarRef} />
					</div>
				</div>
			</section>

			<section id="ml-sol" ref={solRef}>
				<div className="ml-sol-inner">
					<div className="ml-sol-head">
						<div>
							<span className="ml-chip">Our trades</span>
							<h2>Connecting every trade a project needs</h2>
						</div>
						<p>
							Answer a quick guided requirement form with your PIN code and project photos — we route your
							request straight to vetted local contractors ready to quote.
						</p>
					</div>

					<div className="ml-cards">
						{SOLUTION_CARDS.map((card) => (
							<Link
								key={card.tag}
								href={card.href}
								className="ml-card"
								onMouseMove={handleCardTilt}
								onMouseLeave={resetCardTilt}
							>
								<div
									className="ml-card-bg"
									style={{ backgroundImage: `url(${card.image})`, backgroundPosition: card.pos }}
								/>
								<div className="ml-card-ov" />
								<div className="ml-card-top">
									<span className="ml-card-tag-mono">{card.tag}</span>
									<span className="ml-card-arrow" aria-hidden="true">
										→
									</span>
								</div>
								<div className="ml-card-bot">
									<h3 style={{ whiteSpace: 'pre-line' }}>{card.title}</h3>
									<p>{card.body}</p>
								</div>
							</Link>
						))}
					</div>

					<div className="ml-stats">
						{STATS.map((s, idx) => (
							<div key={s.label} className="ml-stat">
								<div className="ml-stat-num">
									{statValues[idx]}
									{s.suffix}
								</div>
								<div className="ml-stat-label">{s.label}</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ─── KNITWEAR × MOSSLINE: CONTRACTORS & WORK SHOWCASE ─── */}
			{showcaseContractors.length > 0 && (
				<section className="ml-kw-sec" ref={kwSecRef} aria-labelledby="ml-pros-title">
					{/* Self-drawing lime thread behind alternating contractor rows */}
					<svg className="ml-kw-yarn" ref={kwSvgRef} aria-hidden="true">
						<path ref={kwPathRef} d="" />
					</svg>

					<div className="ml-kw-inner">
						<div className="ml-kw-head">
							<div>
								<span className="ml-chip">Featured specialists</span>
								<h2 id="ml-pros-title">
									Our contractors.
									<br />
									Real work.
								</h2>
							</div>
							<Link href="/contractors" className="ml-pros-all">
								<span>View all specialists</span>
								<ArrowUpRight size={15} aria-hidden="true" />
							</Link>
						</div>

						<div className="ml-kw-rows">
							{showcaseContractors.map((c, idx) => {
								const cover =
									getMediaUrl(c.cover_image) ||
									getMediaUrl(Array.isArray(c.portfolio) ? c.portfolio[0] : null) ||
									'/images/mossline-interior.jpg';
								const portfolioUrls: string[] = Array.isArray(c.portfolio)
									? c.portfolio
											.map((p: string) => getMediaUrl(p))
											.filter((u: string | null): u is string => Boolean(u))
									: [];
								const href = `/contractors/${c.slug || c.id}`;
								const isFlip = idx % 2 === 1;

								return (
									<article key={c.id} className={`ml-kw-row${isFlip ? ' is-flip' : ''}`}>
										<div
											className="ml-kw-media"
											ref={(el) => {
												kwRowMediaRefs.current[idx] = el;
											}}
										>
											<Link href={href} className="ml-kw-cover">
												{/* eslint-disable-next-line @next/next/no-img-element */}
												<img src={cover} alt={`${c.name} featured work`} loading="lazy" />
												{c.verified && <span className="ml-chip ml-kw-badge">Verified</span>}
											</Link>
											{portfolioUrls.length > 1 && (
												<div className="ml-kw-thumbs">
													{portfolioUrls.slice(0, 3).map((url, tIdx) => (
														<Link key={`${c.id}-kwt-${tIdx}`} href={href} className="ml-kw-thumb">
															{/* eslint-disable-next-line @next/next/no-img-element */}
															<img src={url} alt={`${c.name} work ${tIdx + 1}`} loading="lazy" />
														</Link>
													))}
												</div>
											)}
										</div>

										<div className="ml-kw-copy">
											<span className="ml-kw-idx">
												{String(idx + 1).padStart(2, '0')} · {c.expand?.category?.name || 'Local specialist'}
											</span>
											<h3>
												<Link href={href}>{c.name}.</Link>
											</h3>
											<div className="ml-kw-loc">
												<MapPin size={14} aria-hidden="true" />
												<span>{c.location || 'India'}</span>
											</div>
											<p>
												{c.description ||
													'Verified specialist delivering residential and commercial projects with transparent scope and direct communication.'}
											</p>
											<div className="ml-kw-actions">
												<Link href={href} className="ml-kw-more">
													View profile <ArrowUpRight size={15} aria-hidden="true" />
												</Link>
												<Link href={`${href}#inquiry`} className="ml-kw-pill">
													Get quote
												</Link>
											</div>
										</div>
									</article>
								);
							})}
						</div>

						{workGallery.length > 0 && (
							<div className="ml-work-block">
								<div className="ml-work-head">
									<div>
										<span className="ml-chip">Completed portfolio</span>
										<h3>Work completed by our specialists</h3>
									</div>
									<div className="ml-work-meta">
										<span className="ml-work-count">
											{String(workGallery.length).padStart(2, '0')} projects
										</span>
										<Link href="/contractors" className="ml-work-all">
											Browse all <ArrowUpRight size={14} aria-hidden="true" />
										</Link>
									</div>
								</div>

								<div className="ml-work-showcase">
									{workGallery.map((item, idx) => {
										const isLead = idx === 0;
										return (
											<Link
												key={`${item.url}-${idx}`}
												href={item.href}
												className={`ml-pf-card${isLead ? ' is-lead' : ''}`}
											>
												<div className="ml-pf-img">
													{/* eslint-disable-next-line @next/next/no-img-element */}
													<img
														src={item.url}
														alt={`${item.contractorName} — ${item.category}`}
														loading="lazy"
													/>
													<span className="ml-pf-idx">
														{String(idx + 1).padStart(2, '0')}
													</span>
												</div>
												<div className="ml-pf-bar">
													<div className="ml-pf-info">
														<strong>{item.contractorName}</strong>
														<span>{item.category}</span>
													</div>
													<span className="ml-pf-arrow" aria-hidden="true">
														<ArrowUpRight size={15} />
													</span>
												</div>
											</Link>
										);
									})}
								</div>
							</div>
						)}
					</div>
				</section>
			)}

			{/* ─── HAPPY CUSTOMERS & CONTRACTORS SERVED (EDITORIAL REDESIGN) ─── */}
			<section className="ml-trust-sec" ref={trustSecRef} aria-labelledby="ml-trust-title">
				<div className="ml-trust-inner">
					<div className="ml-trust-head">
						<div>
							<span className="ml-chip">Trusted network</span>
							<h2 id="ml-trust-title">
								Happy customers &amp; contractors we&apos;ve served.
							</h2>
						</div>
						<p>
							Connecting homeowners directly with vetted local practices across major cities, with zero
							middleman noise.
						</p>
					</div>

					{/* Open typographic stat bar (0 -> full count-up animation) */}
					<div className="ml-trust-strip">
						{activeTrustStats.map((s, idx) => (
							<div key={`${s.label}-${idx}`} className="ml-trust-cell">
								<div className="ml-trust-num">
									{(trustValues[idx] ?? s.target).toLocaleString('en-IN')}
									<span>{s.suffix}</span>
								</div>
								<div className="ml-trust-label">{s.label}</div>
							</div>
						))}
					</div>

					{/* Interactive Pull-Quote Spotlight */}
					{activeReviews.length > 0 && (
						<div className="ml-quote-stage">
							<div className="ml-quote-main">
								<span className="ml-chip">{activeReviews[safeActiveVoice].tag}</span>
								<blockquote>“{activeReviews[safeActiveVoice].quote}”</blockquote>
								<div className="ml-quote-attr">
									<strong>{activeReviews[safeActiveVoice].name}</strong>
									<span>{activeReviews[safeActiveVoice].role}</span>
								</div>
							</div>

							<div className="ml-quote-tabs" role="tablist" aria-label="Customer and contractor stories">
								{activeReviews.map((v, idx) => {
									const isActive = safeActiveVoice === idx;
									return (
										<button
											key={v.id || v.name}
											type="button"
											role="tab"
											aria-selected={isActive}
											className={`ml-quote-tab${isActive ? ' is-active' : ''}`}
											onClick={() => setActiveVoice(idx)}
										>
											<span className="ml-qt-idx">{String(idx + 1).padStart(2, '0')}</span>
											<div className="ml-qt-info">
												<strong>{v.name}</strong>
												<span>{v.role}</span>
											</div>
										</button>
									);
								})}
							</div>
						</div>
					)}
				</div>
			</section>

			<section className="ml-marquee-sec" aria-label="Trade categories marquee">
				<div className="ml-marquee-track">
					{[...MARQUEE_TRADES, ...MARQUEE_TRADES].map((item, i) => (
						<Link key={`${item.idx}-${i}`} href={item.href} className="ml-marquee-item">
							<span className="ml-m-idx">{item.idx}</span>
							<span>{item.name}</span>
						</Link>
					))}
				</div>
			</section>

			<section className="ml-cta-band">
				<div className="ml-cta-box">
					<div>
						<span className="ml-chip">Ready to start</span>
						<h2>Scope your project once. Connect with matching specialists.</h2>
						<p>
							Takes under a minute. Enter your mobile number, choose your trade, add your PIN code, and
							get matched directly.
						</p>
					</div>
					<div className="ml-cta-actions">
						<Link href="/quote" className="ml-btn-dark">
							<span>Find matching contractors</span>
							<span aria-hidden="true">›</span>
						</Link>
						<Link href="/contractors" className="ml-btn-lime">
							<span>Browse directory</span>
							<span aria-hidden="true">›</span>
						</Link>
					</div>
				</div>
			</section>
		</main>
	);
}
