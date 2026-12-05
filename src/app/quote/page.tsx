import type { Metadata } from 'next';
import {
	Building2,
	FileText,
	Handshake,
	Lock,
	ShieldCheck,
	TrendingUp,
	Zap,
} from 'lucide-react';
import { InquiryForm } from '@/components/inquiry-form';

export const metadata: Metadata = {
	title: 'Request a Project Quote — Growthoton',
	description:
		'Submit your project requirements, location, and preferred service category to connect with local contractors.',
};

const QUOTE_BENEFITS = [
	{
		icon: ShieldCheck,
		title: 'Local Professionals',
		body: 'Matched with contractors serving your city.',
	},
	{
		icon: Lock,
		title: 'Private Inquiry',
		body: 'Your phone and email are never published.',
	},
	{
		icon: Handshake,
		title: 'All Project Scopes',
		body: 'Covers residential, commercial, and repairs.',
	},
];

const BOTTOM_ITEMS = [
	{ icon: Building2, label: 'Local Professionals' },
	{ icon: Zap, label: 'Direct Contact' },
	{ icon: ShieldCheck, label: 'Your Privacy, Our Priority' },
	{ icon: TrendingUp, label: 'Free Quote Request' },
];

export default function QuotePage() {
	return (
		<main className="quote-shell">
			<div className="container">
				<div className="quote-split">
					<div className="quote-left">
						<h1 className="hero-title">
							Request a
							<br />
							<span className="hero-title-blue">Project Quote</span>
						</h1>

						<p className="hero-subtitle">
							Tell us what needs to be built, renovated, or repaired. Our team reviews your inquiry and
							connects you with matching contractors.
						</p>

						<div className="quote-benefits">
							{QUOTE_BENEFITS.map((item) => {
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
								src="/images/living-room.jpg"
								width={640}
								height={360}
								alt="Completed residential interior project"
							/>
						</div>
					</div>

					<div className="quote-form-card">
						<div className="quote-form-header">
							<span className="quote-form-icon" aria-hidden="true">
								<FileText size={22} />
							</span>
							<h2>Share Your Requirements</h2>
						</div>

						<InquiryForm kind="leads" />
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
