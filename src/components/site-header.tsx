'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

export function SiteHeader() {
	const pathname = usePathname();
	const [scrolled, setScrolled] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);

	useEffect(() => {
		setMobileOpen(false);
	}, [pathname]);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 18);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	if (pathname?.startsWith('/admin')) {
		return null;
	}

	const navLinks = [
		{ href: '/', label: 'Home' },
		{ href: '/services', label: 'Services' },
		{ href: '/contractors', label: 'Contractors' },
		{ href: '/marketing', label: 'Digital Marketing' },
		{ href: '/about', label: 'About' },
		{ href: '/quote', label: 'Contact' },
	];

	return (
		<header className={`site-header${scrolled ? ' scrolled' : ''}`}>
			<div className="container header-inner">
				<Link className="brand" href="/">
					<span className="brand-mark" aria-hidden="true">
						G
					</span>
					<span className="brand-word">Growthoton</span>
				</Link>

				<nav className="header-nav" aria-label="Main navigation">
					{navLinks.map((item) => {
						const active =
							item.href === '/'
								? pathname === '/'
								: pathname === item.href || Boolean(pathname?.startsWith(`${item.href}/`));
						return (
							<Link
								key={item.href}
								href={item.href}
								aria-current={active ? 'page' : undefined}
								className={`header-link${active ? ' active' : ''}`}
							>
								<span>{item.label}</span>
							</Link>
						);
					})}
				</nav>

				<div className="header-actions">
					<Link className="header-outline-pill" href="/register">
						List Your Business
					</Link>
					<Link className="btn-primary-pill" href="/quote">
						Get Started
					</Link>
					<button
						type="button"
						className="mobile-menu-btn"
						aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
						aria-expanded={mobileOpen}
						onClick={() => setMobileOpen((prev) => !prev)}
					>
						{mobileOpen ? <X size={20} /> : <Menu size={20} />}
					</button>
				</div>
			</div>

			{mobileOpen && (
				<div className="mobile-drawer">
					<div className="container mobile-drawer-inner">
						{navLinks.map((item) => {
							const active =
								item.href === '/'
									? pathname === '/'
									: pathname === item.href || Boolean(pathname?.startsWith(`${item.href}/`));
							return (
								<Link
									key={item.href}
									href={item.href}
									aria-current={active ? 'page' : undefined}
									className={`mobile-nav-link${active ? ' active' : ''}`}
								>
									<span>{item.label}</span>
								</Link>
							);
						})}
						<Link href="/register" className="mobile-nav-link">
							<span>List Your Business</span>
						</Link>
						<Link href="/quote" className="btn-primary mobile-cta">
							Get Started
						</Link>
					</div>
				</div>
			)}
		</header>
	);
}
