'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';

export function SiteHeader() {
	const pathname = usePathname();
	const [scrolled, setScrolled] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);

	useEffect(() => {
		setMobileOpen(false);
	}, [pathname]);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 12);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	if (pathname?.startsWith('/admin')) {
		return null;
	}

	const navLinks = [
		{ href: '/services', label: 'Services' },
		{ href: '/contractors', label: 'Contractors' },
		{ href: '/marketing', label: 'Digital Marketing' },
		{ href: '/contact', label: 'Contact' },
	];

	return (
		<header className={`site-header${scrolled ? ' scrolled' : ''}`}>
			<div className="container header-inner">
				<div className="header-left">
					<Link className="brand" href="/">
						<span className="brand-mark" aria-hidden="true">
							<img src="/logo.png" alt="" className="brand-logo-img" width={40} height={40} />
						</span>
						<span className="brand-word">Growthoton</span>
					</Link>
				</div>

				<div className="header-right">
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

					<form method="get" action="/contractors" className="header-search" role="search">
						<Search size={15} className="header-search-icon" aria-hidden="true" />
						<input
							type="search"
							name="q"
							placeholder="Search AC repair, deep cleaning, interiors..."
							aria-label="Search services"
							autoComplete="off"
						/>
					</form>

					<Link className="btn-primary-pill" href="/quote">
						Book service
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
						<form method="get" action="/contractors" className="header-search mobile-search" role="search">
							<Search size={15} className="header-search-icon" aria-hidden="true" />
							<input
								type="search"
								name="q"
								placeholder="Search AC repair, deep cleaning, interiors..."
								aria-label="Search services"
								autoComplete="off"
							/>
						</form>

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
						<Link href="/quote" className="btn-primary mobile-cta">
							Book service
						</Link>
					</div>
				</div>
			)}
		</header>
	);
}
