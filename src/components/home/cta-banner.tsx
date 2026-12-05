import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function CtaBanner() {
	return (
		<section className="lp-cta" aria-labelledby="lp-cta-title">
			<div className="container">
				<div className="lp-cta-card" data-reveal>
					<div className="lp-cta-ticks" aria-hidden="true" />
					<h2 id="lp-cta-title" className="lp-display lp-cta-title">
						Got a project in mind? Measure twice, hire&nbsp;once.
					</h2>
					<div className="lp-cta-row">
					<p className="lp-cta-lead">
						Tell us what you are planning and where. We will point you to the right people.
					</p>
					<div className="lp-cta-actions">
						<Link href="/quote" className="lp-btn lp-btn-ink">
							<span>Start a project brief</span>
							<ArrowRight size={17} aria-hidden="true" />
						</Link>
						<Link href="/register" className="lp-btn lp-btn-outline-ink">
							<span>I run a trade business</span>
						</Link>
					</div>
					</div>
				</div>
			</div>
		</section>
	);
}
