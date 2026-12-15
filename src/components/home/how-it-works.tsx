'use client';

import { useState } from 'react';
import Link from 'next/link';

const STEPS = [
	{
		num: '01',
		title: 'Describe the job',
		body: 'Search by trade and city, or send one brief through the quote form.',
		image: '/images/hero-contractors.jpg',
		alt: 'Contractors reviewing architectural blueprints on a job site',
	},
	{
		num: '02',
		title: 'Compare real profiles',
		body: 'Review services, service areas, and finished project photos side by side.',
		image: '/images/how-it-works.jpg',
		alt: 'Client and interior designer reviewing a floor plan and material samples',
	},
	{
		num: '03',
		title: 'Talk to them directly',
		body: 'Call, message on WhatsApp, or agree on scope and pricing with the specialist.',
		image: '/images/living-room.jpg',
		alt: 'Finished modern living room interior',
	},
];

export function HowItWorks() {
	const [activeIdx, setActiveIdx] = useState(0);
	const activeStep = STEPS[activeIdx] ?? STEPS[0];

	return (
		<section id="how-it-works" className="lp-section lp-how-section" aria-labelledby="lp-how-title">
			<div className="container lp-how-grid">
				<div className="lp-how-content">
					<h2 id="lp-how-title" className="lp-display lp-h2">
						From first search to signed&nbsp;scope.
					</h2>
					<p className="lp-lead lp-how-lead">
						A direct process with zero middleman fees or directory clutter.
					</p>

					<ol className="lp-how-steps">
						{STEPS.map((step, idx) => {
							const isActive = idx === activeIdx;
							return (
								<li key={step.num}>
									<button
										type="button"
										className={`lp-how-step${isActive ? ' is-active' : ''}`}
										onClick={() => setActiveIdx(idx)}
										onMouseEnter={() => setActiveIdx(idx)}
									>
										<span className="lp-how-step-num" aria-hidden="true">
											{step.num}
										</span>
										<span className="lp-how-step-text">
											<span className="lp-how-step-title">{step.title}</span>
											<span className="lp-how-step-body">{step.body}</span>
										</span>
									</button>
								</li>
							);
						})}
					</ol>

					<div className="lp-how-actions">
						<Link href="/quote" className="lp-btn lp-btn-primary lp-how-btn">
							Send a project brief
						</Link>
						<Link href="/contractors" className="lp-btn lp-btn-ghost lp-how-btn">
							Browse specialists
						</Link>
					</div>
				</div>

				<div className="lp-how-media">
					<div className="lp-how-frame">
						<img
							key={activeStep.image}
							src={activeStep.image}
							alt={activeStep.alt}
							width={1264}
							height={848}
							loading="lazy"
						/>
						<div className="lp-how-frame-bar" aria-live="polite">
							<span className="lp-how-frame-step">Step {activeStep.num}</span>
							<span className="lp-how-frame-title">{activeStep.title}</span>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
