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

	// 3. Scroll-reveal is handled declaratively by component-level CSS/motion without mutating React-owned DOM nodes before hydration.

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
							<span className="site-splash-mark">
								<img src="/logo.png" alt="" className="brand-logo-img" width={64} height={64} />
							</span>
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
