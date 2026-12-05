'use client';

import { useEffect, useRef } from 'react';
import { getLenis } from '@/components/lenis-provider';
import { useTrades } from './trades-context';

/**
 * Signature moment: a tape measure that keeps running under the hero.
 * Trade names are printed on it like markings. Scrolling speeds it up.
 */
export function TapeBand() {
	const { trades } = useTrades();
	const trackRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const track = trackRef.current;
		if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let target = 1;
		let current = 1;
		let raf = 0;
		let lenisBound = false;

		const onScroll = (e: { velocity: number }) => {
			target = 1 + Math.min(Math.abs(e.velocity) / 6, 5);
		};

		const tick = () => {
			const anim = track.getAnimations()[0];
			const lenis = getLenis();
			if (lenis && !lenisBound) {
				lenis.on('scroll', onScroll);
				lenisBound = true;
			}
			target += (1 - target) * 0.04;
			current += (target - current) * 0.12;
			if (anim) anim.playbackRate = current;
			raf = requestAnimationFrame(tick);
		};

		// Only spend frames while the band is on screen.
		const io = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(raf);
			if (entry.isIntersecting) raf = requestAnimationFrame(tick);
		});
		io.observe(track);

		return () => {
			io.disconnect();
			cancelAnimationFrame(raf);
			getLenis()?.off('scroll', onScroll);
		};
	}, []);

	const names = trades.map((t) => t.name);

	const segment = (copy: number) => (
		<div className="lp-tape-seg" aria-hidden={copy > 0 ? 'true' : undefined} key={copy}>
			{names.map((name, i) => (
				<span className="lp-tape-item" key={`${copy}-${name}`}>
					<span className="lp-tape-num">{(i + 1) * 10}</span>
					<span className="lp-tape-name">{name}</span>
				</span>
			))}
		</div>
	);

	return (
		<div className="lp-tape" role="region" aria-label="Trades on Growthoton">
			<div className="lp-tape-track" ref={trackRef}>
				{segment(0)}
				{segment(1)}
			</div>
		</div>
	);
}
