'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { getLenis } from '@/components/lenis-provider';

const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPLASH_KEY = 'growthoton_splash_shown';

export function MotionShell({ children }: { children: ReactNode }) {
	const pathname = usePathname();
	const isAdmin = Boolean(pathname?.startsWith('/admin'));
	const isHome = pathname === '/';

	const [showSplash, setShowSplash] = useState(false);
	const [loadPct, setLoadPct] = useState(0);
	const [routeLoading, setRouteLoading] = useState(false);

	// 1. Modern full-screen Mossline curtain splash loader (skipped on /admin & reduced motion)
	useEffect(() => {
		if (isAdmin) return;
		if (typeof window === 'undefined') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (sessionStorage.getItem(SPLASH_KEY)) return;

		sessionStorage.setItem(SPLASH_KEY, '1');
		setShowSplash(true);
		setLoadPct(0);

		const start = performance.now();
		const duration = 920;
		let raf = 0;

		const tick = (now: number) => {
			const t = Math.min(1, (now - start) / duration);
			const eased = 1 - Math.pow(1 - t, 3);
			setLoadPct(Math.round(eased * 100));
			if (t < 1) {
				raf = requestAnimationFrame(tick);
			} else {
				window.setTimeout(() => setShowSplash(false), 120);
			}
		};

		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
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
						className="ml-route-bar"
						initial={{ scaleX: 0, opacity: 1 }}
						animate={{ scaleX: 1, opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.42, ease: APPLE_EASE }}
						aria-hidden="true"
					/>
				)}
			</AnimatePresence>

			{/* Full-screen Mossline Curtain Splash Loader */}
			<AnimatePresence>
				{showSplash && (
					<motion.div
						className="ml-loader"
						initial={{ y: '0%' }}
						exit={{ y: '-100%' }}
						transition={{ duration: 0.68, ease: CURTAIN_EASE }}
						aria-hidden="true"
					>
						<div className="ml-loader-glow" />

						<div className="ml-loader-top">
							<span className="ml-chip">Verified network</span>
							<span className="ml-loader-meta">India · Local trades</span>
						</div>

						<div className="ml-loader-center">
							<motion.div
								className="ml-loader-brand"
								initial={{ opacity: 0, y: 24 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.45, ease: APPLE_EASE }}
							>
								<span className="ml-loader-logo">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img src="/logo.png" alt="" width={44} height={44} />
								</span>
								<span>Growthoton</span>
							</motion.div>
							<motion.p
								className="ml-loader-sub"
								initial={{ opacity: 0, y: 12 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.45, delay: 0.1, ease: APPLE_EASE }}
							>
								Connecting homeowners with vetted local specialists
							</motion.p>
						</div>

						<div className="ml-loader-bottom">
							<div className="ml-loader-track">
								<span
									className="ml-loader-fill"
									style={{ transform: `scaleX(${loadPct / 100})` }}
								/>
							</div>
							<div className="ml-loader-foot">
								<span>Preparing workspace</span>
								<span className="ml-loader-pct">{String(loadPct).padStart(2, '0')}%</span>
							</div>
						</div>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Smooth page transition wrapper */}
			{isHome ? (
				<div key={pathname}>{children}</div>
			) : (
				<motion.div
					key={pathname}
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.38, ease: APPLE_EASE }}
					style={{ paddingTop: '62px' }}
				>
					{children}
				</motion.div>
			)}
		</>
	);
}
