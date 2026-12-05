'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

export function LenisProvider({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();

	useEffect(() => {
		const isAdmin = pathname?.startsWith('/admin');
		if (isAdmin) {
			return;
		}

		lenisInstance = new Lenis({
			duration: 1.05,
			easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
			orientation: 'vertical',
			gestureOrientation: 'vertical',
			smoothWheel: true,
			touchMultiplier: 1.5,
		});

		let rafId = 0;
		function raf(time: number) {
			lenisInstance?.raf(time);
			rafId = requestAnimationFrame(raf);
		}
		rafId = requestAnimationFrame(raf);

		return () => {
			cancelAnimationFrame(rafId);
			lenisInstance?.destroy();
			lenisInstance = null;
		};
	}, [pathname]);

	return <>{children}</>;
}

export function getLenis() {
	return lenisInstance;
}

