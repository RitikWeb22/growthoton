import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { Hero } from '@/components/home/hero';
import { HowItWorks } from '@/components/home/how-it-works';
import { Services } from '@/components/home/services';
import { ForProfessionals } from '@/components/home/for-professionals';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Growthoton — Find local professionals for your project',
		description: 'Find contractors by service and location, explore portfolios, and submit project inquiries. Register your business and discover digital marketing support.',
		image: 'https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/d1363b5b-594a-4bef-b197-cf7173e3c7f6.png',
		jsonLd: [
			{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Growthoton' },
			{ '@context': 'https://schema.org', '@type': 'Organization', name: 'Growthoton' },
		],
	});
}

export default function Home() {
	return (
		<main>
			<Hero />
			<HowItWorks />
			<Services />
			<ForProfessionals />
		</main>
	);
}
