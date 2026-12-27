import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Inter_Tight, JetBrains_Mono, Space_Grotesk, Space_Mono } from 'next/font/google';
import './globals.css';
import './mossline.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { QuickRequestWidget } from '@/components/quick-request-widget';
import { LenisProvider } from '@/components/lenis-provider';
import { MotionShell } from '@/components/motion-shell';
import { Toaster } from '@/components/ui/sonner';
import { SITE_NAME, SITE_URL, organizationJsonLd, websiteJsonLd } from '@/lib/seo';

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: '#18181B',
};

const instrumentSans = Instrument_Sans({
	subsets: ['latin'],
	weight: ['400', '500', '600', '700'],
	style: 'normal',
	display: 'swap',
	variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
	subsets: ['latin'],
	weight: ['500', '600', '700'],
	style: 'normal',
	display: 'swap',
	variable: '--font-display',
});

const interTight = Inter_Tight({
	subsets: ['latin'],
	style: 'normal',
	display: 'swap',
	variable: '--font-inter-tight',
});

const jetbrainsMono = JetBrains_Mono({
	subsets: ['latin'],
	style: 'normal',
	display: 'swap',
	variable: '--font-jetbrains-mono',
});

const spaceMono = Space_Mono({
	subsets: ['latin'],
	weight: ['400', '700'],
	style: 'normal',
	display: 'swap',
	variable: '--font-mono',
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
	category: 'Home & Construction Marketplace',
	creator: SITE_NAME,
	publisher: SITE_NAME,
	alternates: {
		canonical: SITE_URL,
		languages: {
			'en-IN': SITE_URL,
			'x-default': SITE_URL,
		},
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
		icon: [
			{ url: '/favicon.ico', sizes: '48x48' },
			{ url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
			{ url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
			{ url: '/favicon-192x192.png', type: 'image/png', sizes: '192x192' },
		],
		shortcut: '/favicon.ico',
		apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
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
		<html
			lang="en"
			className={`${instrumentSans.variable} ${spaceGrotesk.variable} ${spaceMono.variable} ${interTight.variable} ${jetbrainsMono.variable}`}
			suppressHydrationWarning
		>
			<body suppressHydrationWarning>
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
				<LenisProvider>
					<div id="root">
						<SiteHeader />
						<MotionShell>{children}</MotionShell>
						<SiteFooter />
						<QuickRequestWidget />
					</div>
					<Toaster />
				</LenisProvider>
			</body>
		</html>
	);
}
