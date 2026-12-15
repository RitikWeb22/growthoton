import './stageshow-ui.css';

export function HeroProductStage({ city = 'Bengaluru' }: { city?: string }) {
	return (
		<div className="ss-stage" aria-hidden="true">
			<div className="ss-window">
				<div className="ss-chrome">
					<div className="ss-dots">
						<span />
						<span />
						<span />
					</div>
					<span className="ss-chrome-title">Modular kitchen · {city}</span>
					<span className="ss-pill-sage">Verified only</span>
				</div>

				<div className="ss-body">
					<div className="ss-row ss-row-active">
						<div className="ss-row-left">
							<span className="ss-avatar">A</span>
							<div className="ss-row-text">
								<span className="ss-row-title">Aarav Interior Studio</span>
								<span className="ss-row-sub">Indiranagar · 140+ projects</span>
							</div>
						</div>
						<span className="ss-mono">4.94</span>
						<span className="ss-btn-mini">Request quote</span>
					</div>

					<div className="ss-row">
						<div className="ss-row-left">
							<span className="ss-avatar">K</span>
							<div className="ss-row-text">
								<span className="ss-row-title">Kora Craft &amp; Millwork</span>
								<span className="ss-row-sub">Koramangala · Verified</span>
							</div>
						</div>
						<span className="ss-mono">4.89</span>
						<span className="ss-btn-mini ss-btn-mini-ghost">Profile</span>
					</div>

					<div className="ss-row ss-row-muted">
						<div className="ss-row-left">
							<span className="ss-avatar" />
							<div className="ss-row-text" style={{ width: '65%' }}>
								<span className="ss-bar" style={{ width: '78%' }} />
								<span className="ss-bar ss-bar-sm" style={{ width: '48%' }} />
							</div>
						</div>
						<span className="ss-bar" style={{ width: 28 }} />
					</div>
				</div>
			</div>
		</div>
	);
}

export function HowItWorksStage({ stepIndex }: { stepIndex: number }) {
	return (
		<div className="ss-stage" aria-hidden="true">
			<div className="ss-window">
				<div className="ss-chrome">
					<div className="ss-dots">
						<span />
						<span />
						<span />
					</div>
					<span className="ss-chrome-title">
						{stepIndex === 0
							? 'New project brief'
							: stepIndex === 1
								? 'Compare specialists'
								: 'Direct scope & quote'}
					</span>
					<span className="ss-pill-sage">Step 0{stepIndex + 1}</span>
				</div>

				{stepIndex === 0 && (
					<div className="ss-body">
						<div className="ss-field-box">
							<span className="ss-field-label">Trade</span>
							<span className="ss-field-val">Home renovation</span>
						</div>
						<div className="ss-field-box">
							<span className="ss-field-label">Pincode</span>
							<span className="ss-mono">560038</span>
						</div>
						<div className="ss-row ss-row-muted">
							<div className="ss-row-text" style={{ width: '100%' }}>
								<span className="ss-bar" style={{ width: '70%' }} />
								<span className="ss-bar ss-bar-sm" style={{ width: '45%' }} />
							</div>
							<span className="ss-btn-mini">Send brief</span>
						</div>
					</div>
				)}

				{stepIndex === 1 && (
					<div className="ss-body">
						<div className="ss-row ss-row-active">
							<div className="ss-row-left">
								<span className="ss-avatar">V</span>
								<div className="ss-row-text">
									<span className="ss-row-title">Vastu Build Group</span>
									<span className="ss-row-sub">Civil &amp; remodeling · 18 projects</span>
								</div>
							</div>
							<span className="ss-pill-sage">Verified</span>
						</div>
						<div className="ss-row">
							<div className="ss-row-left">
								<span className="ss-avatar">S</span>
								<div className="ss-row-text">
									<span className="ss-row-title">Studio Nirmaan</span>
									<span className="ss-row-sub">Turnkey interiors · 12 projects</span>
								</div>
							</div>
							<span className="ss-mono">4.91</span>
						</div>
						<div className="ss-row ss-row-muted">
							<span className="ss-bar" style={{ width: '58%' }} />
							<span className="ss-bar" style={{ width: 42 }} />
						</div>
					</div>
				)}

				{stepIndex === 2 && (
					<div className="ss-body">
						<div className="ss-row ss-row-active">
							<div className="ss-row-left">
								<span className="ss-avatar">V</span>
								<div className="ss-row-text">
									<span className="ss-row-title">Scope estimate shared</span>
									<span className="ss-row-sub">Site visit scheduled · Direct contact</span>
								</div>
							</div>
							<span className="ss-mono">₹2,40,000</span>
						</div>
						<div className="ss-field-box">
							<span className="ss-field-label">Direct channel</span>
							<span className="ss-pill-sage">WhatsApp &amp; Phone</span>
						</div>
						<div className="ss-row ss-row-muted">
							<span className="ss-bar" style={{ width: '64%' }} />
							<span className="ss-btn-mini">Confirm scope</span>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

export function TwoSidesStage({ variant }: { variant: 'owners' | 'pros' }) {
	return (
		<div className="ss-stage" aria-hidden="true">
			<div className="ss-window">
				<div className="ss-chrome">
					<div className="ss-dots">
						<span />
						<span />
						<span />
					</div>
					<span className="ss-chrome-title">
						{variant === 'owners' ? 'Specialist profile' : 'Practice leads inbox'}
					</span>
					<span className={variant === 'owners' ? 'ss-pill-sage' : 'ss-pill-muted'}>
						{variant === 'owners' ? 'Verified' : 'Direct'}
					</span>
				</div>

				{variant === 'owners' ? (
					<div className="ss-body">
						<div className="ss-row ss-row-active">
							<div className="ss-row-left">
								<span className="ss-avatar">M</span>
								<div className="ss-row-text">
									<span className="ss-row-title">Mehta Civil &amp; Interiors</span>
									<span className="ss-row-sub">560001 · Zero booking fees</span>
								</div>
							</div>
							<span className="ss-btn-mini">Call</span>
						</div>
						<div className="ss-row ss-row-muted">
							<div className="ss-row-text" style={{ width: '75%' }}>
								<span className="ss-bar" style={{ width: '80%' }} />
								<span className="ss-bar ss-bar-sm" style={{ width: '50%' }} />
							</div>
							<span className="ss-mono">4.92</span>
						</div>
					</div>
				) : (
					<div className="ss-body">
						<div className="ss-row ss-row-active">
							<div className="ss-row-left">
								<span className="ss-avatar">R</span>
								<div className="ss-row-text">
									<span className="ss-row-title">3BHK kitchen &amp; wardrobe</span>
									<span className="ss-row-sub">Pincode 560038 · Direct brief</span>
								</div>
							</div>
							<span className="ss-btn-mini">Reply</span>
						</div>
						<div className="ss-row ss-row-muted">
							<div className="ss-row-text" style={{ width: '75%' }}>
								<span className="ss-bar" style={{ width: '72%' }} />
								<span className="ss-bar ss-bar-sm" style={{ width: '44%' }} />
							</div>
							<span className="ss-pill-sage">New</span>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

export function MarketingStage() {
	return (
		<div className="ss-stage" aria-hidden="true">
			<div className="ss-window">
				<div className="ss-chrome">
					<div className="ss-dots">
						<span />
						<span />
						<span />
					</div>
					<span className="ss-chrome-title">Local campaign overview</span>
					<span className="ss-mono">42 inquiries</span>
				</div>

				<div className="ss-body">
					<div className="ss-chart-bars">
						<span style={{ height: '32%' }} />
						<span style={{ height: '48%' }} />
						<span style={{ height: '42%' }} />
						<span style={{ height: '65%' }} />
						<span className="is-dark" style={{ height: '78%' }} />
						<span className="is-hi" style={{ height: '94%' }} />
					</div>

					<div className="ss-row ss-row-active">
						<div className="ss-row-left">
							<span className="ss-avatar">G</span>
							<div className="ss-row-text">
								<span className="ss-row-title">Google Search &amp; Maps</span>
								<span className="ss-row-sub">High-intent city queries</span>
							</div>
						</div>
						<span className="ss-pill-sage">+38% calls</span>
					</div>

					<div className="ss-row ss-row-muted">
						<span className="ss-bar" style={{ width: '62%' }} />
						<span className="ss-bar" style={{ width: 46 }} />
					</div>
				</div>
			</div>
		</div>
	);
}

