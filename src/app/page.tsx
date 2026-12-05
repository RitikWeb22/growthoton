import type { Metadata } from 'next';
import './landing.css';
import { TradesProvider } from '@/components/home/trades-context';
import { Hero } from '@/components/home/hero';
import { TapeBand } from '@/components/home/tape-band';
import { Categories } from '@/components/home/categories';
import { HowItWorks } from '@/components/home/how-it-works';
import { TwoSides } from '@/components/home/two-sides';
import { DigitalMarketingSection } from '@/components/home/digital-marketing';
import { CtaBanner } from '@/components/home/cta-banner';
import { LandingReveal } from '@/components/home/landing-reveal';

export const metadata: Metadata = {
	title: 'Growthoton | Find local contractors and grow your trade business',
	description:
		'Compare local contractors, interior studios and trade specialists, then contact them directly. Trade businesses can list their work and grow with ads, social and local SEO.',
	openGraph: {
		title: 'Growthoton | Find local contractors and grow your trade business',
		description:
			'Compare local contractors, interior studios and trade specialists, then contact them directly.',
		images: ['/images/hero-homeowner.jpg'],
	},
};

export default function Home() {
	return (
		<main className="lp">
			<TradesProvider>
				<Hero />
				<TapeBand />
				<Categories />
			</TradesProvider>
			<HowItWorks />
			<TwoSides />
			<DigitalMarketingSection />
			<CtaBanner />
			<LandingReveal />
		</main>
	);
}
