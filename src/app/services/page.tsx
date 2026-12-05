import type { Metadata } from 'next';
import './services.css';
import { ServicesDirectory } from '@/components/services-directory';

export const metadata: Metadata = {
	title: 'Services | Growthoton',
	description:
		'Explore all local contractor and home trade categories on Growthoton. Filter by trade, compare specialists and connect directly.',
};

export default function ServicesPage() {
	return <ServicesDirectory />;
}
