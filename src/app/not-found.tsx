import Link from 'next/link';
import { Building2, FileText, Home, Info, Layers, Search, Store, TrendingUp } from 'lucide-react';

const QUICK_LINKS = [
	{ href: '/services', label: 'Services', icon: Layers },
	{ href: '/contractors', label: 'Contractors', icon: Search },
	{ href: '/marketing', label: 'Digital Marketing', icon: TrendingUp },
	{ href: '/quote', label: 'Request a Quote', icon: FileText },
	{ href: '/register', label: 'List Your Business', icon: Store },
	{ href: '/about', label: 'About Growthoton', icon: Info },
];

export default function NotFound() {
	return (
		<main className="not-found-shell">
			<div className="container not-found-inner">
				<div className="not-found-code" aria-hidden="true">
					404
				</div>

				<h1 className="not-found-title">Page not found</h1>
				<p className="not-found-desc">
					This page may have been moved or removed. Return to the homepage or jump to one of the pages below.
				</p>

				<div className="not-found-actions">
					<Link href="/" className="not-found-btn-primary">
						<Home size={16} aria-hidden="true" />
						<span>Back to Home</span>
					</Link>
					<Link href="/contractors" className="not-found-btn-outline">
						<Building2 size={16} aria-hidden="true" />
						<span>Browse Contractors</span>
					</Link>
				</div>

				<div className="not-found-card">
					<h2 className="not-found-card-heading">Popular pages</h2>
					<div className="not-found-grid">
						{QUICK_LINKS.map((item) => {
							const Icon = item.icon;
							return (
								<Link key={item.href} href={item.href} className="not-found-tile">
									<Icon size={16} aria-hidden="true" />
									<span>{item.label}</span>
								</Link>
							);
						})}
					</div>
				</div>
			</div>
		</main>
	);
}
