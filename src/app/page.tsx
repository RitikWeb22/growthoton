import type { Metadata } from 'next';
import { MosslineHome } from '@/components/home/mossline-home';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Growthoton | Build With Verified Local Contractors & Home Services',
	description:
		'Compare verified interior, aluminium & glass, fabrication, carpentry, and waterproofing contractors across India. Matched by trade and PIN code with zero booking fees.',
	path: '/',
	image: '/images/mossline-hero.jpg',
	absoluteTitle: true,
	keywords: [
		'find local contractors',
		'home renovation India',
		'interior designers Delhi Mumbai Bengaluru',
		'aluminium glass contractors',
		'fabrication contractors',
		'carpentry contractors',
		'waterproofing contractors',
		'verified local contractors India',
	],
});

export default function Home() {
	return <MosslineHome />;
}
