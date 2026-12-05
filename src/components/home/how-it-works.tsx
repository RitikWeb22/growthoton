import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const STEPS = [
	{
		title: 'Describe the job',
		body: 'Search by trade and city, or send one brief through the quote form and our team follows up.',
	},
	{
		title: 'Compare real profiles',
		body: 'Read what each business does, where it works and look through photos of finished projects.',
	},
	{
		title: 'Talk to them directly',
		body: 'Call, message on WhatsApp or send an inquiry. You agree the scope and price with the pro.',
	},
];

export function HowItWorks() {
	return (
		<section id="how-it-works" className="lp-section lp-blueprint" aria-labelledby="lp-how-title">
			<div className="lp-blueprint-grid" aria-hidden="true" />
			<div className="container lp-how">
				<div className="lp-how-top">
					<div data-reveal>
						<p className="lp-kicker lp-kicker-light">How it works</p>
						<h2 id="lp-how-title" className="lp-display lp-h2 lp-on-dark">
							From first search to signed&nbsp;scope.
						</h2>
					</div>
					<figure className="lp-how-photo" data-reveal>
						<img
							src="/images/how-it-works.jpg"
							alt="Client and interior designer reviewing a floor plan and material samples"
							width={1264}
							height={848}
							loading="lazy"
						/>
						<figcaption>Material samples on the table, plan on the tablet.</figcaption>
					</figure>
				</div>

				<div className="lp-steps-wrap">
				<div className="lp-steps-line" aria-hidden="true" data-reveal />
				<ol className="lp-steps">
					{STEPS.map((step, idx) => (
						<li key={step.title} className="lp-step" data-reveal style={{ '--i': idx } as React.CSSProperties}>
							<span className="lp-step-num" aria-hidden="true">
								{idx + 1}
							</span>
							<h3>{step.title}</h3>
							<p>{step.body}</p>
						</li>
					))}
				</ol>
				</div>

				<div className="lp-how-cta" data-reveal>
					<Link href="/quote" className="lp-btn lp-btn-tape">
						<span>Send a project brief</span>
						<ArrowRight size={17} aria-hidden="true" />
					</Link>
					<Link href="/contractors" className="lp-btn lp-btn-outline-light">
						<span>Browse contractors</span>
					</Link>
				</div>
			</div>
		</section>
	);
}
