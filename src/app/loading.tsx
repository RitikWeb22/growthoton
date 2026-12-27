export default function Loading() {
	return (
		<main className="ml-loader is-static" aria-busy="true" aria-label="Loading page">
			<div className="ml-loader-glow" />

			<div className="ml-loader-top">
				<span className="ml-chip">Verified network</span>
				<span className="ml-loader-meta">Loading</span>
			</div>

			<div className="ml-loader-center">
				<div className="ml-loader-brand">
					<span className="ml-loader-logo">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img src="/logo.png" alt="" width={44} height={44} />
					</span>
					<span>Growthoton</span>
				</div>
				<p className="ml-loader-sub">Connecting homeowners with vetted local specialists</p>
			</div>

			<div className="ml-loader-bottom">
				<div className="ml-loader-track">
					<span className="ml-loader-fill is-indeterminate" />
				</div>
				<div className="ml-loader-foot">
					<span>Loading page</span>
					<span className="ml-loader-pct">···</span>
				</div>
			</div>
		</main>
	);
}
