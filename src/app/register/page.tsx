import type { Metadata } from 'next';
import {
	Building2,
	Image as ImageIcon,
	MapPin,
	PhoneCall,
	ShieldCheck,
	Store,
	TrendingUp,
} from 'lucide-react';
import { InquiryForm } from '@/components/inquiry-form';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'List Your Contracting or Trade Business Free',
	description:
		'Register your construction firm, interior design studio, or local trade business on Growthoton to showcase your portfolio and receive direct phone, WhatsApp, and quote inquiries.',
	path: '/register',
	image: '/images/hero-contractors.jpg',
	keywords: [
		'list contractor business India',
		'register construction company directory',
		'get interior design leads India',
		'free contractor listing India',
	],
});

const REGISTER_BENEFITS = [
	{
		icon: ShieldCheck,
		title: 'Dedicated Business Profile',
		body: 'Get discovered by local customers searching your trade.',
	},
	{
		icon: ImageIcon,
		title: 'Project Portfolio Showcase',
		body: 'Display completed project photos, services, and coverage areas.',
	},
	{
		icon: PhoneCall,
		title: 'Direct Customer Inquiries',
		body: 'Receive phone, WhatsApp, and quote requests.',
	},
];

const BOTTOM_ITEMS = [
	{ icon: Building2, label: 'Business Directory' },
	{ icon: ShieldCheck, label: 'Reviewed Profiles' },
	{ icon: PhoneCall, label: 'Direct Inquiries' },
	{ icon: MapPin, label: 'Local Visibility' },
];

export default function RegisterPage() {
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'List Your Business', path: '/register' },
	]);

	return (
		<main className="quote-shell">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<div className="container">
				<div className="quote-split">
					<div className="quote-left">
						<h1 className="hero-title">
							List Your Business on
							<br />
							<span className="hero-title-blue">Growthoton</span>
						</h1>

						<p className="hero-subtitle">
							Apply to join our local contractor directory. Our team reviews each application before
							publishing your business profile and portfolio.
						</p>

						<div className="quote-benefits">
							{REGISTER_BENEFITS.map((item) => {
								const Icon = item.icon;
								return (
									<div key={item.title} className="quote-benefit-row">
										<span className="quote-benefit-icon" aria-hidden="true">
											<Icon size={18} />
										</span>
										<div>
											<h3>{item.title}</h3>
											<p>{item.body}</p>
										</div>
									</div>
								);
							})}
						</div>

						<div className="quote-photo-wrap">
							<img
								src="/images/hero-contractors.jpg"
								width={640}
								height={360}
								alt="Contractor reviewing project blueprints on site"
							/>
						</div>
					</div>

					<div className="quote-form-card">
						<div className="quote-form-header">
							<span className="quote-form-icon" aria-hidden="true">
								<Store size={22} />
							</span>
							<h2>Register Your Business</h2>
						</div>

						<InquiryForm kind="registrations" />
					</div>
				</div>

				<div className="quote-bottom-bar">
					{BOTTOM_ITEMS.map((item) => {
						const Icon = item.icon;
						return (
							<div key={item.label} className="quote-bottom-item">
								<Icon size={17} aria-hidden="true" />
								<span>{item.label}</span>
							</div>
						);
					})}
				</div>
			</div>
		</main>
	);
}
