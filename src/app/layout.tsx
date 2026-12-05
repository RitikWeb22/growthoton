import type { Metadata } from 'next';
import { Archivo, Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { LenisProvider } from '@/components/lenis-provider';
import { Toaster } from '@/components/ui/sonner';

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
	title: 'Growthoton — Find the Right Professionals for Every Project',
	description:
		'Discover trusted local contractors and service professionals for your home, business, and everyday needs. Explore portfolios, request quotes, and grow with digital marketing.',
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
	return (
		<html lang="en" className={`${inter.variable} ${plusJakarta.variable} ${archivo.variable}`} suppressHydrationWarning>
			<body suppressHydrationWarning>
				<LenisProvider>
					<div id="root">
						<SiteHeader />
						{children}
						<SiteFooter />
					</div>
					<Toaster />
				</LenisProvider>
			</body>
		</html>
	);
}
