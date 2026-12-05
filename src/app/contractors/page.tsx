import { Suspense } from 'react';
import type { Metadata } from 'next';
import './contractors.css';
import { ContractorDirectory } from '@/components/contractor-directory';

export const metadata: Metadata = {
	title: 'Contractors Directory | Growthoton',
	description:
		'Search verified local contractors by trade and city. Compare business profiles, view portfolios and request quotes directly.',
};

export default function ContractorsPage() {
	return (
		<main>
			<Suspense fallback={<div className="section"><p>Loading directory…</p></div>}>
				<ContractorDirectory />
			</Suspense>
		</main>
	);
}
