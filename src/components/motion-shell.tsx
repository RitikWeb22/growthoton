'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { getLenis } from '@/components/lenis-provider';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPLASH_KEY = 'growthoton_splash_shown';

export function MotionShell({ children }: { children: ReactNode }) {
	const pathname = usePathname();
	const isAdmin = Boolean(pathname?.startsWith('/admin'));

	const [showSplash, setShowSplash] = useState(false);
	const [routeLoading, setRouteLoading] = useState(false);

	// 1. One-time fast brand loading splash per session (skipped on /admin & reduced motion)
	useEffect(() => {
		if (isAdmin) return;
		if (typeof window === 'undefined') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (sessionStorage.getItem(SPLASH_KEY)) return;

		sessionStorage.setItem(SPLASH_KEY, '1');
		setShowSplash(true);
		const timer = window.setTimeout(() => setShowSplash(false), 620);
		return () => window.clearTimeout(timer);
	}, [isAdmin]);

	// 2. Top progress bar + scroll-to-top on route change
	useEffect(() => {
		if (isAdmin) return;
		setRouteLoading(true);
		const lenis = getLenis();
		if (lenis) {
			lenis.scrollTo(0, { immediate: true });
		} else {
			window.scrollTo(0, 0);
		}
		const t = window.setTimeout(() => setRouteLoading(false), 420);
		return () => window.clearTimeout(t);
	}, [pathname, isAdmin]);

	// 3. Apple-style text & scroll reveals across all public pages
	useEffect(() => {
		if (isAdmin) return;
		if (typeof window === 'undefined') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const main = document.querySelector<HTMLElement>('main');
		if (!main) return;

		const vh = window.innerHeight;
		const headings = Array.from(main.querySelectorAll<HTMLElement>('h1, h2'));
		const cards = Array.from(
			main.querySelectorAll<HTMLElement>('.sp-card, .cd-card, .mk-card, .sp-bundle-card, .mk-step, .lp-faq-item'),
		);

		const targets: HTMLElement[] = [];

		headings.forEach((el) => {
			if (el.closest('[data-reveal]')) return;
			const rect = el.getBoundingClientRect();
			if (rect.top > vh * 0.92) {
				el.classList.add('apple-reveal-pending');
				targets.push(el);
			} else {
				el.classList.add('apple-reveal-now');
			}
		});

		cards.forEach((el, idx) => {
			const rect = el.getBoundingClientRect();
			if (rect.top > vh * 0.95) {
				el.style.setProperty('--stagger', String(idx % 4));
				el.classList.add('scroll-card-pending');
				targets.push(el);
			}
		});

		if (targets.length === 0) return;

		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						const el = entry.target as HTMLElement;
						if (el.classList.contains('apple-reveal-pending')) {
							el.classList.remove('apple-reveal-pending');
							el.classList.add('apple-reveal-in');
						}
						if (el.classList.contains('scroll-card-pending')) {
							el.classList.remove('scroll-card-pending');
							el.classList.add('scroll-card-in');
						}
						io.unobserve(el);
					}
				}
			},
			{ rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
		);

		targets.forEach((el) => io.observe(el));

		return () => io.disconnect();
	}, [pathname, isAdmin]);

	if (isAdmin) {
		return <>{children}</>;
	}

	return (
		<>
			{/* Top route transition progress bar */}
			<AnimatePresence>
				{routeLoading && (
					<motion.div
						key={`bar-${pathname}`}
						className="route-progress-bar"
						initial={{ scaleX: 0, opacity: 1 }}
						animate={{ scaleX: 1, opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.42, ease: APPLE_EASE }}
						aria-hidden="true"
					/>
				)}
			</AnimatePresence>

			{/* Initial branded splash loader */}
			<AnimatePresence>
				{showSplash && (
					<motion.div
						className="site-splash"
						initial={{ opacity: 1 }}
						exit={{ opacity: 0, y: -16 }}
						transition={{ duration: 0.42, ease: APPLE_EASE }}
						aria-hidden="true"
					>
						<motion.div
							className="site-splash-inner"
							initial={{ opacity: 0, scale: 0.94, y: 10 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							transition={{ duration: 0.35, ease: APPLE_EASE }}
						>
							<span className="site-splash-mark">G</span>
							<span className="site-splash-word">Growthoton</span>
							<span className="site-splash-bar">
								<motion.span
									className="site-splash-fill"
									initial={{ scaleX: 0 }}
									animate={{ scaleX: 1 }}
									transition={{ duration: 0.52, ease: APPLE_EASE }}
								/>
							</span>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Smooth page transition wrapper */}
			<motion.div
				key={pathname}
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.38, ease: APPLE_EASE }}
			>
				{children}
			</motion.div>
		</>
	);
}
