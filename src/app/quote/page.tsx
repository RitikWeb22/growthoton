import type { Metadata } from 'next';
import { Handshake, Lock, ShieldCheck } from 'lucide-react';
import './quote.css';
import { CustomerRequirementForm } from '@/components/customer-requirement-form';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Request a Free Project Quote from Local Specialists',
	description:
		'Submit your interior, aluminium & glass, fabrication, carpentry, or waterproofing requirements to connect with vetted local specialists in your PIN code.',
	path: '/quote',
	image: '/images/mossline-interior.jpg',
	keywords: [
		'request contractor quote India',
		'free home renovation quote',
		'interior design estimate near me',
		'hire local specialist India',
	],
});

const QUOTE_BENEFITS = [
	{
		icon: ShieldCheck,
		title: 'PIN-matched local specialists',
		body: 'Matched with vetted practices actively serving your city and 6-digit PIN code.',
	},
	{
		icon: Lock,
		title: 'Private & secure request',
		body: 'Your mobile number is never published publicly — shared only with matched pros.',
	},
	{
		icon: Handshake,
		title: 'Five core trade flows',
		body: 'Tailored questions for Interior, Aluminium & Glass, Fabrication, Carpentry & Waterproofing.',
	},
];

export default function QuotePage() {
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Request Quote', path: '/quote' },
	]);

	return (
		<main className="qk-shell">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<div className="container qk-split">
				<div className="qk-left">
					<span className="qk-chip">Project intake</span>
					<h1 className="qk-title">
						<span className="qk-ln">
							<span>It starts with</span>
						</span>
						<span className="qk-ln">
							<span>one quote.</span>
						</span>
					</h1>
					<p className="qk-lead">
						Answer a few simple questions about your project and connect directly with verified contractors
						serving your area.
					</p>

					<div className="qk-list">
						{QUOTE_BENEFITS.map((item) => {
							const Icon = item.icon;
							return (
								<div key={item.title} className="qk-item">
									<span className="qk-item-dot" aria-hidden="true" />
									<span className="qk-item-icon" aria-hidden="true">
										<Icon size={17} />
									</span>
									<div>
										<h3>{item.title}</h3>
										<p>{item.body}</p>
									</div>
								</div>
							);
						})}
					</div>

					<div className="qk-media-frame">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src="/images/mossline-interior.jpg"
							alt="Minimalist renovated living room by vetted specialists"
						/>
					</div>
				</div>

				<div className="qk-form-card">
					<div className="qk-form-head">
						<span className="qk-chip">Guided flow</span>
						<h2>Find matching contractors</h2>
						<p>Takes under a minute. Progress is saved automatically as you move between steps.</p>
					</div>

					<CustomerRequirementForm />
				</div>
			</div>
		</main>
	);
}
