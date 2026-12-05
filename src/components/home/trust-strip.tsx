import { Layers, MessageSquare, PhoneCall, ShieldCheck } from 'lucide-react';

const ITEMS = [
	{
		icon: Layers,
		title: 'Multiple Service Categories',
		subtitle: 'Construction, interiors, trades & maintenance',
	},
	{
		icon: ShieldCheck,
		title: 'Authentic Business Profiles',
		subtitle: 'Real portfolios and verified badges',
	},
	{
		icon: PhoneCall,
		title: 'Direct Communication',
		subtitle: 'Connect via phone, WhatsApp, or quote form',
	},
	{
		icon: MessageSquare,
		title: 'Guided Inquiry Routing',
		subtitle: 'Submit requirements in under a minute',
	},
];

export function TrustStrip() {
	return (
		<section className="trust-section" aria-label="Platform highlights">
			<div className="container trust-inner">
				{ITEMS.map((item) => {
					const Icon = item.icon;
					return (
						<div key={item.title} className="trust-item">
							<div className="trust-icon">
								<Icon size={18} />
							</div>
							<div className="trust-text">
								<strong>{item.title}</strong>
								<span>{item.subtitle}</span>
							</div>
						</div>
					);
				})}
			</div>
		</section>
	);
}

