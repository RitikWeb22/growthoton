import type { Metadata } from 'next';
import { Handshake, Lock, ShieldCheck } from 'lucide-react';
import './quote.css';
import { InquiryForm } from '@/components/inquiry-form';
import { HowItWorksStage } from '@/components/stageshow-ui';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Request a Free Project Quote from Local Specialists',
	description:
		'Submit your construction, interior design, renovation, electrical, or plumbing requirements to connect with vetted local specialists in your city.',
	path: '/quote',
	image: '/images/living-room.jpg',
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
		title: 'Local specialists',
		body: 'Matched with vetted practices serving your city and pincode.',
	},
	{
		icon: Lock,
		title: 'Private request',
		body: 'Your phone number and email are never published publicly.',
	},
	{
		icon: Handshake,
		title: 'All project scopes',
		body: 'Covers residential builds, remodeling, and repairs.',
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
					<h1 className="qk-title">Request a project quote.</h1>
					<p className="qk-lead">
						Tell us what needs to be built, renovated, or repaired. Connect directly with matching local
						specialists.
					</p>

					<div className="qk-list">
						{QUOTE_BENEFITS.map((item) => {
							const Icon = item.icon;
							return (
								<div key={item.title} className="qk-item">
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

					<div className="qk-stage-frame">
						<HowItWorksStage stepIndex={0} />
					</div>
				</div>

				<div className="qk-form-card">
					<div className="qk-form-head">
						<h2>Share your requirements</h2>
						<p>Expect a direct response with scope and pricing guidance.</p>
					</div>

					<InquiryForm kind="leads" />
				</div>
			</div>
		</main>
	);
}
