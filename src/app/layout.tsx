import type { Metadata } from 'next';
import { Archivo, Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { LenisProvider } from '@/components/lenis-provider';
import { MotionShell } from '@/components/motion-shell';
import { Toaster } from '@/components/ui/sonner';
import { SITE_NAME, SITE_URL, organizationJsonLd, websiteJsonLd } from '@/lib/seo';

const inter = Inter({
	weight: ['400', '500', '600', '700'],
	subsets: ['latin'],
	display: 'swap',
	variable: '--font-roboto',
});

const plusJakarta = Plus_Jakarta_Sans({
	weight: ['500', '600', '700', '800'],
	subsets: ['latin'],
	display: 'swap',
	variable: '--font-roboto-slab',
});

const archivo = Archivo({
	subsets: ['latin'],
	display: 'swap',
	axes: ['wdth'],
	variable: '--font-display',
});

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: {
		default: 'Growthoton | Find Verified Local Contractors & Home Services in India',
		template: '%s | Growthoton',
	},
	description:
		'Find verified local contractors, interior designers, renovation teams, electricians, and plumbers across India. Compare profiles, contact pros directly with zero middleman fees, or grow your trade business online.',
	applicationName: SITE_NAME,
	keywords: [
		'local contractors India',
		'home renovation contractors',
		'interior designers near me',
		'civil construction contractors',
		'electrician plumber near me',
		'digital marketing for contractors',
		'Growthoton',
	],
	alternates: {
		canonical: SITE_URL,
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			'max-image-preview': 'large',
			'max-snippet': -1,
			'max-video-preview': -1,
		},
	},
	openGraph: {
		type: 'website',
		siteName: SITE_NAME,
		locale: 'en_IN',
		url: SITE_URL,
		title: 'Growthoton | Find Verified Local Contractors & Home Services',
		description:
			'Compare local contractors, interior studios, and trade specialists, then contact them directly with zero middleman fees.',
		images: [{ url: '/images/hero-homeowner.jpg', width: 1200, height: 630, alt: 'Growthoton Local Contractors' }],
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Growthoton | Find Verified Local Contractors & Home Services',
		description:
			'Compare local contractors, interior studios, and trade specialists, then contact them directly.',
		images: ['/images/hero-homeowner.jpg'],
	},
	icons: {
		icon: '/favicon.png?v=2',
		shortcut: '/favicon.png?v=2',
		apple: '/favicon.png?v=2',
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const orgSchema = organizationJsonLd();
	const siteSchema = websiteJsonLd();

	return (
		<html lang="en" className={`${inter.variable} ${plusJakarta.variable} ${archivo.variable}`} suppressHydrationWarning>
			<body suppressHydrationWarning>
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
				<LenisProvider>
					<div id="root">
						<SiteHeader />
						<MotionShell>{children}</MotionShell>
						<SiteFooter />
					</div>
					<Toaster />
				</LenisProvider>
			</body>
		</html>
	);
}
