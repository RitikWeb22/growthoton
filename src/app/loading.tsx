export default function Loading() {
	return (
		<main className="page-loader-shell" aria-busy="true" aria-label="Loading page">
			<div className="page-loader-card">
				<span className="page-loader-mark" aria-hidden="true">
					G
				</span>
				<div className="page-loader-track" aria-hidden="true">
					<span className="page-loader-bar" />
				</div>
				<p className="page-loader-text">Loading Growthoton...</p>
			</div>
		</main>
	);
}
