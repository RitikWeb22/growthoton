import type { Metadata } from 'next';
import Link from 'next/link';
import {
	ArrowRight,
	ArrowUpRight,
	Building2,
	Check,
	Compass,
	Megaphone,
	MessageCircle,
	Search,
	ShieldCheck,
	Target,
	TrendingUp,
} from 'lucide-react';
import './marketing.css';
import { FlatIcon } from '@/components/flat-icons';
import { InquiryForm } from '@/components/inquiry-form';
import { MARKETING_SERVICES } from '@/lib/marketplace-meta';
import { SITE_URL, breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Digital Marketing for Contractors & Trade Businesses',
	description:
		'Meta Ads, Google Ads, Local SEO, Google Business Profile optimization, and websites built to generate local project leads for contractors and interior studios in India.',
	path: '/marketing',
	image: '/images/digital-marketing.jpg',
	keywords: [
		'digital marketing for contractors India',
		'meta ads for interior designers',
		'google ads for construction company',
		'local SEO for contractors',
		'contractor lead generation India',
	],
});

const PROCESS_STEPS = [
	{
		title: 'Audit & local setup',
		body: 'We review your service areas, Google Business Profile, directory listing, and call or WhatsApp tracking.',
	},
	{
		title: 'Project-first creatives',
		body: 'We turn your real site photos, before-and-afters, and walkthroughs into ads and pages homeowners trust.',
	},
	{
		title: 'City-targeted launch',
		body: 'Launch Google Search and Meta campaigns focused on neighborhoods where you actually want to take jobs.',
	},
	{
		title: 'Direct inquiry routing',
		body: 'Qualified calls, WhatsApp messages, and quote briefs go straight to your team with clear monthly reporting.',
	},
];

const DIFFERENCES = [
	{
		title: 'City & neighborhood targeting',
		body: 'Spend budget only in the cities and pin codes your crew serves, not wasted broad impressions.',
	},
	{
		title: 'Built around real project photos',
		body: 'Homeowners hire proof of craftsmanship. We showcase your completed rooms, builds, and finishes.',
	},
	{
		title: 'Direct WhatsApp & call funnels',
		body: 'Short paths from ad click to phone call, WhatsApp chat, or structured project inquiry form.',
	},
	{
		title: 'Clear reporting, no vanity metrics',
		body: 'Track real inquiries, cost per lead, and local map visibility instead of confusing agency jargon.',
	},
];

const TRADES_WE_GROW = [
	'Civil & Construction Firms',
	'Interior Design Studios',
	'Home Renovation Teams',
	'Electrical & Plumbing Pros',
	'Painting & Waterproofing',
	'AC, HVAC & Maintenance',
];

const CONSULTATION_STEPS = [
	'We review your trade, target cities, and current online presence',
	'We map out the highest-intent channels (Google Ads, Meta Ads, or Local SEO)',
	'You get a clear action plan and budget recommendation with zero obligation',
];

export default async function MarketingPage({
	searchParams,
}: {
	searchParams: Promise<{ service?: string }>;
}) {
	const resolved = await searchParams;
	const defaultService = resolved?.service || '';
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Digital Marketing', path: '/marketing' },
	]);
	const serviceSchema = {
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: 'Digital Marketing for Contractors & Trade Businesses',
		provider: { '@id': `${SITE_URL}/#organization` },
		areaServed: { '@type': 'Country', name: 'India' },
		hasOfferCatalog: {
			'@type': 'OfferCatalog',
			name: 'Contractor Marketing Services',
			itemListElement: MARKETING_SERVICES.map((s) => ({
				'@type': 'Offer',
				itemOffered: { '@type': 'Service', name: s.title, description: s.description },
			})),
		},
	};

	return (
		<main className="mk">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
			{/* Hero */}
			<section className="mk-hero" aria-labelledby="mk-hero-title">
				<div className="container mk-hero-grid">
					<div className="mk-hero-copy">
						<p className="mk-kicker">
							<span className="mk-kicker-dot" aria-hidden="true" />
							Digital marketing for trades
						</p>
						<h1 id="mk-hero-title" className="mk-display mk-h1">
							Turn completed projects into a steady pipeline of local&nbsp;jobs.
						</h1>
						<p className="mk-lead">
							Meta Ads, Google Ads, Local SEO, and high-converting websites built specifically for
							contractors, interior studios, and local service businesses.
						</p>

						<div className="mk-hero-actions">
							<Link href="#marketing-form" className="mk-btn mk-btn-primary">
								<span>Request a Growth Plan</span>
								<ArrowRight size={17} aria-hidden="true" />
							</Link>
							<Link href="#marketing-services" className="mk-btn mk-btn-ghost">
								<span>Explore 8 Services</span>
							</Link>
						</div>

						<ul className="mk-hero-chips" aria-label="Core growth channels">
							<li>
								<Search size={14} aria-hidden="true" />
								<span>Google Search &amp; Maps</span>
							</li>
							<li>
								<Megaphone size={14} aria-hidden="true" />
								<span>Meta Project Ads</span>
							</li>
							<li>
								<MessageCircle size={14} aria-hidden="true" />
								<span>WhatsApp &amp; Call Funnels</span>
							</li>
						</ul>
					</div>

					<div className="mk-hero-visual">
						<figure className="mk-hero-photo">
							<img
								src="/images/digital-marketing.jpg"
								alt="Marketing performance dashboard on a laptop beside interior material samples"
								width={1264}
								height={848}
								fetchPriority="high"
							/>
						</figure>
						<div className="mk-hero-card">
							<span className="mk-hero-card-label">Full-funnel local growth</span>
							<ul>
								<li>
									<Target size={15} aria-hidden="true" />
									<span>High-intent city search campaigns</span>
								</li>
								<li>
									<TrendingUp size={15} aria-hidden="true" />
									<span>Google Business Profile &amp; Local SEO</span>
								</li>
								<li>
									<Compass size={15} aria-hidden="true" />
									<span>Dedicated quote landing pages</span>
								</li>
							</ul>
						</div>
					</div>
				</div>
			</section>

			{/* 8 Marketing Services */}
			<section id="marketing-services" className="mk-services" aria-labelledby="mk-services-title">
				<div className="container">
					<div className="mk-section-head">
						<div>
							<p className="mk-kicker">What we do</p>
							<h2 id="mk-services-title" className="mk-display mk-h2">
								Eight growth channels built for trade&nbsp;businesses.
							</h2>
						</div>
						<p className="mk-section-sub">
							Pick a single channel or combine paid ads, local SEO, and a faster website into one system.
						</p>
					</div>

					<div className="mk-grid">
						{MARKETING_SERVICES.map((service) => (
							<article key={service.id} className="mk-card">
								<div className="mk-card-top">
									<span className="mk-card-icon" aria-hidden="true">
										<FlatIcon name={service.id} size={34} />
									</span>
									<span className="mk-card-outcome">{service.outcome}</span>
								</div>
								<h3 className="mk-display mk-card-title">{service.title}</h3>
								<p className="mk-card-desc">{service.description}</p>
								<Link
									href={`/marketing?service=${encodeURIComponent(service.title)}#marketing-form`}
									className="mk-card-link"
								>
									<span>Request this service</span>
									<ArrowUpRight size={16} aria-hidden="true" />
								</Link>
							</article>
						))}
					</div>
				</div>
			</section>

			{/* How Our Growth System Works (Blueprint Navy) */}
			<section className="mk-process" aria-labelledby="mk-process-title">
				<div className="mk-blueprint-grid" aria-hidden="true" />
				<div className="container mk-process-inner">
					<div className="mk-process-top">
						<div>
							<p className="mk-kicker mk-kicker-light">How we work</p>
							<h2 id="mk-process-title" className="mk-display mk-h2 mk-on-dark">
								A clear system from ad click to booked&nbsp;site&nbsp;visit.
							</h2>
						</div>
						<figure className="mk-process-photo">
							<img
								src="/images/how-it-works.jpg"
								alt="Team reviewing project plans and material samples"
								width={1264}
								height={848}
								loading="lazy"
							/>
						</figure>
					</div>

					<ol className="mk-steps">
						{PROCESS_STEPS.map((step, idx) => (
							<li key={step.title} className="mk-step">
								<span className="mk-step-num" aria-hidden="true">
									{idx + 1}
								</span>
								<h3 className="mk-display">{step.title}</h3>
								<p>{step.body}</p>
							</li>
						))}
					</ol>
				</div>
			</section>

			{/* Why Contractors Pick Growthoton + Verticals */}
			<section className="mk-why" aria-labelledby="mk-why-title">
				<div className="container mk-why-grid">
					<div className="mk-why-left">
						<div className="mk-why-head">
							<span className="mk-shield" aria-hidden="true">
								<ShieldCheck size={20} strokeWidth={2.1} />
							</span>
							<h2 id="mk-why-title" className="mk-display mk-h3">
								Built for local trades, not generic e-commerce.
							</h2>
						</div>
						<p className="mk-why-lead">
							Contracting and interior businesses win on local trust, visual proof, and fast responses.
							Every campaign we run is structured around how homeowners actually hire.
						</p>
						<div className="mk-diff-list">
							{DIFFERENCES.map((item) => (
								<div key={item.title} className="mk-diff-item">
									<h3>{item.title}</h3>
									<p>{item.body}</p>
								</div>
							))}
						</div>
					</div>

					<aside className="mk-verticals-card">
						<span className="mk-verticals-kicker">
							<Building2 size={15} aria-hidden="true" />
							<span>Trades we help grow</span>
						</span>
						<h3 className="mk-display mk-verticals-title">
							Whether you run a 3-person crew or a full studio.
						</h3>
						<ul className="mk-verticals-list">
							{TRADES_WE_GROW.map((trade) => (
								<li key={trade}>
									<Check size={16} strokeWidth={2.4} aria-hidden="true" />
									<span>{trade}</span>
								</li>
							))}
						</ul>
						<div className="mk-verticals-foot">
							<p>Not listed in our contractor directory yet?</p>
							<Link href="/register" className="mk-btn mk-btn-ghost">
								<span>List Your Business</span>
								<ArrowUpRight size={16} aria-hidden="true" />
							</Link>
						</div>
					</aside>
				</div>
			</section>

			{/* Consultation Form Section */}
			<section id="marketing-form" className="mk-consult" aria-labelledby="mk-consult-title">
				<div className="container">
					<div className="mk-consult-panel">
						<div className="mk-consult-ticks" aria-hidden="true" />
						<div className="mk-consult-copy">
							<span className="mk-consult-tag">Free Consultation</span>
							<h2 id="mk-consult-title" className="mk-display mk-consult-title">
								Ready to win more local projects?
							</h2>
							<p className="mk-consult-lead">
								Tell us about your business, city, and goals. Our team will follow up with a practical
								marketing plan tailored to your trade.
							</p>

							<ul className="mk-consult-list">
								{CONSULTATION_STEPS.map((item) => (
									<li key={item}>
										<Check size={16} strokeWidth={2.5} aria-hidden="true" />
										<span>{item}</span>
									</li>
								))}
							</ul>
						</div>

						<div className="mk-consult-form">
							<InquiryForm kind="marketing_leads" defaultService={defaultService} />
						</div>
					</div>
				</div>
			</section>
		</main>
	);
}
