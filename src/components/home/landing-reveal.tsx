'use client';

import { useEffect } from 'react';

/** Reveals [data-reveal] elements as they enter the viewport. Content stays visible without JS. */
export function LandingReveal() {
	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let io: IntersectionObserver | null = null;
		const rafId = window.requestAnimationFrame(() => {
			const root = document.querySelector<HTMLElement>('.lp');
			if (!root) return;

			const els = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
			const vh = window.innerHeight;
			// Elements already on screen stay put (no flash after hydration); the rest rise in on scroll.
			els.forEach((el) => {
				if (el.getBoundingClientRect().top > vh * 0.92) el.classList.add('is-pending');
			});
			root.classList.add('lp-motion');

			io = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) {
							entry.target.classList.add('is-in');
							entry.target.classList.remove('is-pending');
							io?.unobserve(entry.target);
						}
					}
				},
				{ rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
			);
			els.forEach((el) => el.classList.contains('is-pending') && io?.observe(el));
		});

		return () => {
			window.cancelAnimationFrame(rafId);
			io?.disconnect();
		};
	}, []);

	return null;
}
