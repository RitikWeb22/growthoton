'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Share2 } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { DEFAULT_SITE_CONFIG, getTelUrl, getWhatsAppUrl } from '@/lib/marketplace-meta';

export function SiteFooter() {
	const pathname = usePathname();
	const categories = usePocketbaseRecords('categories', { sort: 'sort_order,created', perPage: 4 });
	const content = usePocketbaseRecords('content', { perPage: 5 });

	if (pathname?.startsWith('/admin')) {
		return null;
	}

	const settings = content.records.find((r) => r.key === 'settings') || content.records[0];
	const phone = settings?.phone || DEFAULT_SITE_CONFIG.phone;
	const whatsapp = settings?.whatsapp || DEFAULT_SITE_CONFIG.whatsapp;
	const email = settings?.email || DEFAULT_SITE_CONFIG.email;
	const address = settings?.address || DEFAULT_SITE_CONFIG.address;
	const instagram = settings?.instagram || DEFAULT_SITE_CONFIG.instagram;
	const linkedin = settings?.linkedin || DEFAULT_SITE_CONFIG.linkedin;
	const twitter = settings?.twitter || DEFAULT_SITE_CONFIG.twitter;

	const year = new Date().getFullYear();
	const waHref = getWhatsAppUrl(whatsapp, 'Hello Growthoton team, I would like to discuss a project.');
	const telHref = getTelUrl(phone);

	const fallbackCategories = [
		{ id: 'construction', name: 'Construction' },
		{ id: 'interior', name: 'Interior Design' },
	];

	const visibleCats =
		categories.records.length > 0
			? categories.records.filter((c) => c.visible !== false).slice(0, 3)
			: fallbackCategories;

	return (
		<footer className="site-footer">
			<div className="container">
				<div className="footer-top-5">
					<div className="footer-brand-col">
						<Link href="/" className="footer-brand-name">
							<span className="brand-mark" aria-hidden="true">
								G
							</span>
							<span>Growthoton</span>
						</Link>
						<p className="footer-tagline">
							Local contractor directory and digital marketing for service businesses.
						</p>
					</div>

					<div className="footer-col">
						<h4 className="footer-col-title">Quick Links</h4>
						<ul className="footer-links">
							<li>
								<Link href="/">Home</Link>
							</li>
							<li>
								<Link href="/services">Services</Link>
							</li>
							<li>
								<Link href="/contractors">Contractors</Link>
							</li>
							<li>
								<Link href="/about">About Us</Link>
							</li>
							<li>
								<Link href="/quote">Contact</Link>
							</li>
						</ul>
					</div>

					<div className="footer-col">
						<h4 className="footer-col-title">Services</h4>
						<ul className="footer-links">
							{visibleCats.map((cat) => (
								<li key={cat.id}>
									<Link href={categories.records.length > 0 ? `/contractors?category=${cat.id}` : '/contractors'}>
										{cat.name}
									</Link>
								</li>
							))}
							<li>
								<Link href="/marketing">Digital Marketing</Link>
							</li>
							<li>
								<Link href="/contractors">All Categories</Link>
							</li>
						</ul>
					</div>

					<div className="footer-col">
						<h4 className="footer-col-title">Get in Touch</h4>
						<ul className="footer-links footer-contact">
							{telHref && (
								<li className="footer-contact-line">
									<Phone size={15} aria-hidden="true" />
									<a href={telHref}>{phone}</a>
								</li>
							)}
							<li className="footer-contact-line">
								<Mail size={15} aria-hidden="true" />
								<a href={`mailto:${email}`}>{email}</a>
							</li>
							<li className="footer-contact-line">
								<MapPin size={15} aria-hidden="true" />
								<span>{address}</span>
							</li>
						</ul>
					</div>

					<div className="footer-col">
						<h4 className="footer-col-title">Follow Us</h4>
						<div className="footer-social">
							{instagram && (
								<a href={instagram} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="Instagram">
									<Instagram size={16} />
								</a>
							)}
							{linkedin && (
								<a href={linkedin} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="LinkedIn">
									<Linkedin size={16} />
								</a>
							)}
							{twitter && (
								<a href={twitter} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="X">
									<Share2 size={16} />
								</a>
							)}
							{waHref && (
								<a href={waHref} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="WhatsApp">
									<MessageCircle size={16} />
								</a>
							)}
						</div>
					</div>
				</div>

				<div className="footer-bottom">
					<p className="footer-copy">&copy; {year} Growthoton. All rights reserved.</p>
					<div className="footer-legal">
						<Link href="/privacy">Privacy Policy</Link>
						<span aria-hidden="true">|</span>
						<Link href="/terms">Terms &amp; Conditions</Link>
					</div>
				</div>
			</div>
		</footer>
	);
}
