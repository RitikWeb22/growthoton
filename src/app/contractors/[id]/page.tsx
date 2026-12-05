import type { Metadata } from 'next';
import { ContractorProfile } from '@/components/contractor-profile';

export const metadata: Metadata = {
	title: 'Professional profile & portfolio — Growthoton',
	description:
		'Explore this professional’s services and project portfolio. Send a private inquiry to discuss your requirements, location and next steps.',
};

export default function ContractorDetailPage() {
	return (
		<main>
			<ContractorProfile />
		</main>
	);
}
