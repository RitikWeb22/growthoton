import type { Metadata } from 'next';
import './landing.css';
import { TradesProvider } from '@/components/home/trades-context';
import { Hero } from '@/components/home/hero';
import { TapeBand } from '@/components/home/tape-band';
import { Categories } from '@/components/home/categories';
import { HowItWorks } from '@/components/home/how-it-works';
import { TwoSides } from '@/components/home/two-sides';
import { DigitalMarketingSection } from '@/components/home/digital-marketing';
import { HomeFaq } from '@/components/home/faq';
import { CtaBanner } from '@/components/home/cta-banner';
import { LandingReveal } from '@/components/home/landing-reveal';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Growthoton | Find Verified Local Contractors & Grow Your Trade Business',
	description:
		'Compare verified civil contractors, interior designers, renovators, electricians, and plumbers across India. Contact pros directly with zero booking fees, or grow your trade business with Meta Ads, Google Ads, and Local SEO.',
	path: '/',
	image: '/images/hero-homeowner.jpg',
	absoluteTitle: true,
	keywords: [
		'find local contractors',
		'home renovation India',
		'interior designers Delhi Mumbai Bengaluru',
		'civil contractors near me',
		'contractor marketing agency India',
		'verified local contractors India',
		'home construction contractors near me',
	],
});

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
			<HomeFaq />
			<CtaBanner />
			<LandingReveal />
		</main>
	);
}
