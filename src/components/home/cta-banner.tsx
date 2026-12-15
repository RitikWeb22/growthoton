import Link from 'next/link';

export function CtaBanner() {
	return (
		<section className="lp-cta" aria-labelledby="lp-cta-title">
			<div className="container">
				<div className="lp-cta-card">
					<div className="lp-cta-copy">
						<h2 id="lp-cta-title" className="lp-display lp-cta-title">
							Got a project in mind? Measure twice, hire&nbsp;once.
						</h2>
						<p className="lp-cta-lead">
							Tell us what you are planning and where. Connect directly with vetted specialists.
						</p>
					</div>

					<div className="lp-cta-actions">
						<Link href="/quote" className="lp-btn lp-btn-primary lp-cta-btn">
							Start a project brief
						</Link>
						<Link href="/register" className="lp-btn lp-btn-ghost lp-cta-btn">
							List your practice
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}
