import type { Metadata } from 'next';
import Link from 'next/link';
import {
	Compass,
	Eye,
	Gem,
	Headphones,
	MapPin,
	Rocket,
	ShieldCheck,
	Target,
	TrendingUp,
	Zap,
} from 'lucide-react';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'About Growthoton — Local Services & Business Growth',
	description:
		'Learn how Growthoton connects homeowners with verified local contractors across India and helps trade businesses grow online with Meta Ads, Google Ads, and Local SEO.',
	path: '/about',
	image: '/images/how-it-works.jpg',
	keywords: [
		'about Growthoton',
		'local contractor marketplace India',
		'contractor directory India',
		'trade business marketing partner',
	],
});

const MISSION_CARDS = [
	{
		icon: Target,
		title: 'Our Mission',
		body: 'Make local services easy to find and help contractors grow online.',
	},
	{
		icon: Eye,
		title: 'Our Vision',
		body: 'Become a trusted directory and marketing partner for local service businesses.',
	},
	{
		icon: Gem,
		title: 'Our Values',
		body: 'Transparency, direct communication, practical tools, and steady growth.',
	},
];

const PARTNER_PILLARS = [
	{
		icon: ShieldCheck,
		title: 'Verified Profiles',
		body: 'Browse contractors with business details and portfolios.',
	},
	{
		icon: Rocket,
		title: 'Grow Your Business',
		body: 'Reach more local customers with digital marketing.',
	},
	{
		icon: Zap,
		title: 'Easy Discovery',
		body: 'Filter professionals by trade category and location.',
	},
	{
		icon: Headphones,
		title: 'Direct Contact',
		body: 'Reach businesses by phone, WhatsApp, or quote form.',
	},
	{
		icon: Compass,
		title: 'All-in-One Tools',
		body: 'Directory listings and marketing campaigns in one place.',
	},
	{
		icon: MapPin,
		title: 'Local Focus',
		body: 'Built for neighborhood and city-level service businesses.',
	},
];

export default function AboutPage() {
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'About', path: '/about' },
	]);

	return (
		<main>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			{/* Hero */}
			<section className="about-hero">
				<div className="container about-hero-grid">
					<div className="about-hero-copy" data-anim>
						<h1 className="hero-title">
							Building a Stronger
							<br />
							Local Business <span className="hero-title-blue">Ecosystem</span>
						</h1>
						<p className="hero-subtitle">
							We connect customers with local contractors and help service businesses grow online.
						</p>
						<Link href="/services" className="btn-primary-pill-lg">
							Explore Services
						</Link>
					</div>

					<div className="about-hero-media" data-anim data-anim-delay="100">
						<img
							src="/images/how-it-works.jpg"
							width={640}
							height={420}
							alt="Growthoton workspace and project planning"
						/>
					</div>
				</div>
			</section>

			{/* Our Story */}
			<section className="section-block">
				<div className="container about-story-grid">
					<div className="about-story-media" data-anim>
						<img
							src="/images/digital-marketing.jpg"
							width={560}
							height={380}
							alt="Team reviewing local contractor campaigns"
							loading="lazy"
						/>
					</div>

					<div className="about-story-copy" data-anim data-anim-delay="100">
						<h2 className="section-title">From a simple idea to a growing platform</h2>
						<p className="section-lead">
							Growthoton started with a straightforward goal: make it easy for homeowners and businesses to
							find reliable local contractors, and give those contractors the tools to reach more customers.
						</p>
						<p className="section-lead">
							Today, the platform brings together trade categories, business profiles, direct inquiries, and
							digital marketing services in one place.
						</p>
					</div>
				</div>
			</section>

			{/* Mission / Vision / Values */}
			<section className="section-block-alt">
				<div className="container">
					<div className="about-mvv-grid">
						{MISSION_CARDS.map((card, idx) => {
							const Icon = card.icon;
							return (
								<div
									key={card.title}
									className="about-mvv-card"
									data-anim
									data-anim-delay={String(idx * 80)}
								>
									<span className="about-mvv-icon" aria-hidden="true">
										<Icon size={24} />
									</span>
									<div>
										<h3>{card.title}</h3>
										<p>{card.body}</p>
									</div>
								</div>
							);
						})}
					</div>
				</div>
			</section>

			{/* Growth Partner Grid */}
			<section className="section-block">
				<div className="container about-partner-split">
					<div className="about-partner-copy" data-anim>
						<h2 className="section-title">A Directory and Growth Partner</h2>
						<p className="section-lead">
							Growthoton pairs a searchable contractor directory with hands-on digital marketing services.
						</p>
						<Link href="/quote" className="btn-primary-pill-lg" style={{ marginTop: '1.35rem' }}>
							Get Started
						</Link>
					</div>

					<div className="about-partner-grid">
						{PARTNER_PILLARS.map((item, idx) => {
							const Icon = item.icon;
							return (
								<div
									key={item.title}
									className="about-partner-card"
									data-anim
									data-anim-delay={String((idx % 3) * 70)}
								>
									<span className="about-partner-icon" aria-hidden="true">
										<Icon size={20} />
									</span>
									<h3>{item.title}</h3>
									<p>{item.body}</p>
								</div>
							);
						})}
					</div>
				</div>
			</section>

			{/* CTA Banner */}
			<section className="cta-wrap" data-anim>
				<div className="container">
					<div className="cta-banner-navy">
						<div className="cta-banner-copy">
							<h2 className="cta-heading">Let&apos;s Grow Together</h2>
							<p className="cta-sub">
								Join Growthoton to connect with local customers and expand your online presence.
							</p>
						</div>

						<div className="cta-banner-right">
							<Link href="/register" className="cta-btn-white-pill">
								List Your Business
							</Link>
							<TrendingUp className="cta-chart-accent" size={72} strokeWidth={1.75} aria-hidden="true" />
						</div>
					</div>
				</div>
			</section>
		</main>
	);
}
