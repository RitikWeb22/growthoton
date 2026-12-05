'use client';

import { useEffect } from 'react';

export default function ErrorBoundary({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<main className="section">
			<h1>Oops! Something went wrong.</h1>
			<p>An unexpected error occurred while loading this page.</p>
			<button className="red-button" onClick={() => reset()}>
				Try again
			</button>
		</main>
	);
}
