'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
	{ href: '/services', label: 'Services' },
	{ href: '/contractors', label: 'Contractors' },
	{ href: '/marketing', label: 'Marketing' },
	{ href: '/quote', label: 'Quote' },
	{ href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
	const pathname = usePathname();
	const [scrolled, setScrolled] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);

	useEffect(() => {
		setMobileOpen(false);
	}, [pathname]);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 24);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	if (pathname?.startsWith('/admin')) {
		return null;
	}

	const isHome = pathname === '/';

	return (
		<>
			<header className={`ml-nav${scrolled ? ' is-scrolled' : ''}${!isHome ? ' is-inner' : ''}`}>
				<div className="ml-nav-left">
					<Link className="ml-logo" href="/" aria-label="Growthoton home">
						<span className="ml-logo-mark" aria-hidden="true">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img src="/logo.png" alt="" width={28} height={28} />
						</span>
						<span>Growthoton</span>
					</Link>
				</div>

				<nav className="ml-menu" aria-label="Main navigation">
					{NAV_LINKS.map((item) => {
						const active =
							pathname === item.href || Boolean(pathname?.startsWith(`${item.href}/`));
						return (
							<Link
								key={item.href}
								href={item.href}
								aria-current={active ? 'page' : undefined}
								className={`ml-menu-link${active ? ' is-active' : ''}`}
							>
								<span>{item.label}</span>
								<span className="ml-chev" aria-hidden="true" />
							</Link>
						);
					})}
				</nav>

				<div className="ml-nav-right">
					<Link className="ml-cta-link" href="/quote">
						<span>Get a quote</span>
						<span className="ml-cta-sq" aria-hidden="true">
							›
						</span>
					</Link>

					<button
						type="button"
						className="ml-mobile-btn"
						aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
						aria-expanded={mobileOpen}
						onClick={() => setMobileOpen((prev) => !prev)}
					>
						{mobileOpen ? <X size={18} /> : <Menu size={18} />}
					</button>
				</div>
			</header>

			{mobileOpen && (
				<div className="ml-mobile-drawer" role="dialog" aria-label="Mobile navigation">
					{NAV_LINKS.map((item) => {
						const active =
							pathname === item.href || Boolean(pathname?.startsWith(`${item.href}/`));
						return (
							<Link
								key={item.href}
								href={item.href}
								aria-current={active ? 'page' : undefined}
								className={`ml-mobile-link${active ? ' is-active' : ''}`}
							>
								<span>{item.label}</span>
								<span className="ml-chev" aria-hidden="true" />
							</Link>
						);
					})}
					<Link className="ml-mobile-cta" href="/quote">
						<span>Find matching contractors</span>
						<span aria-hidden="true">›</span>
					</Link>
				</div>
			)}
		</>
	);
}
