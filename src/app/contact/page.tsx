import type { Metadata } from 'next';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import '../quote/quote.css';
import { InquiryForm } from '@/components/inquiry-form';
import { DEFAULT_SITE_CONFIG, getTelUrl, getWhatsAppUrl } from '@/lib/marketplace-meta';
import { breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
	title: 'Contact Growthoton',
	description:
		'Get in touch with the Growthoton team for support with finding local specialists, listing your trade practice, or local marketing.',
	path: '/contact',
	image: '/images/hero-contractors.jpg',
});

export default function ContactPage() {
	const crumbs = breadcrumbJsonLd([
		{ name: 'Home', path: '/' },
		{ name: 'Contact', path: '/contact' },
	]);

	const telHref = getTelUrl(DEFAULT_SITE_CONFIG.phone);
	const waHref = getWhatsAppUrl(
		DEFAULT_SITE_CONFIG.whatsapp,
		'Hello Growthoton team, I would like to get in touch.',
	);

	return (
		<main className="qk-shell">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
			<div className="container qk-split">
				<div className="qk-left">
					<h1 className="qk-title">Contact Growthoton.</h1>
					<p className="qk-lead">
						Questions about finding a specialist, listing your trade practice, or local campaigns.
					</p>

					<div className="qk-list">
						{telHref && (
							<div className="qk-item">
								<span className="qk-item-icon" aria-hidden="true">
									<Phone size={17} />
								</span>
								<div>
									<h3>Phone</h3>
									<a href={telHref} className="qk-item-link">
										{DEFAULT_SITE_CONFIG.phone}
									</a>
								</div>
							</div>
						)}

						<div className="qk-item">
							<span className="qk-item-icon" aria-hidden="true">
								<Mail size={17} />
							</span>
							<div>
								<h3>Email</h3>
								<a href={`mailto:${DEFAULT_SITE_CONFIG.email}`} className="qk-item-link">
									{DEFAULT_SITE_CONFIG.email}
								</a>
							</div>
						</div>

						{waHref && (
							<div className="qk-item">
								<span className="qk-item-icon" aria-hidden="true">
									<MessageCircle size={17} />
								</span>
								<div>
									<h3>WhatsApp</h3>
									<a href={waHref} target="_blank" rel="noopener noreferrer" className="qk-item-link">
										Message on WhatsApp
									</a>
								</div>
							</div>
						)}

						<div className="qk-item">
							<span className="qk-item-icon" aria-hidden="true">
								<MapPin size={17} />
							</span>
							<div>
								<h3>Office</h3>
								<p>{DEFAULT_SITE_CONFIG.address}</p>
							</div>
						</div>
					</div>
				</div>

				<div className="qk-form-card">
					<div className="qk-form-head">
						<h2>Send us a message</h2>
						<p>Share your question or project details and we will reply shortly.</p>
					</div>

					<InquiryForm kind="leads" />
				</div>
			</div>
		</main>
	);
}
