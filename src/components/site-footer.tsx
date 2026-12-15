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
				<div className="footer-top-kora">
					<div className="footer-brand-col">
						<Link href="/" className="footer-brand-name">
							<span className="brand-mark" aria-hidden="true">
								<img src="/logo.png" alt="" className="brand-logo-img" width={40} height={40} />
							</span>
							<span>Growthoton</span>
						</Link>
						<p className="footer-tagline">
							Local specialist directory and digital marketing for trade practices.
						</p>
						<div className="footer-social">
							{instagram && (
								<a href={instagram} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="Instagram">
									<Instagram size={15} />
								</a>
							)}
							{linkedin && (
								<a href={linkedin} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="LinkedIn">
									<Linkedin size={15} />
								</a>
							)}
							{twitter && (
								<a href={twitter} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="X">
									<Share2 size={15} />
								</a>
							)}
							{waHref && (
								<a href={waHref} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="WhatsApp">
									<MessageCircle size={15} />
								</a>
							)}
						</div>
					</div>

					<div className="footer-col">
						<h4 className="footer-col-title">Marketplace</h4>
						<ul className="footer-links">
							<li>
								<Link href="/services">Services</Link>
							</li>
							<li>
								<Link href="/contractors">Specialists</Link>
							</li>
							<li>
								<Link href="/marketing">Digital marketing</Link>
							</li>
							<li>
								<Link href="/register">List your practice</Link>
							</li>
							<li>
								<Link href="/about">About</Link>
							</li>
						</ul>
					</div>

					<div className="footer-col">
						<h4 className="footer-col-title">Categories</h4>
						<ul className="footer-links">
							{visibleCats.map((cat) => (
								<li key={cat.id}>
									<Link href={categories.records.length > 0 ? `/contractors?category=${cat.id}` : '/contractors'}>
										{cat.name}
									</Link>
								</li>
							))}
							<li>
								<Link href="/contractors">All categories</Link>
							</li>
						</ul>
					</div>

					<div className="footer-col">
						<h4 className="footer-col-title">Contact</h4>
						<ul className="footer-links footer-contact">
							{telHref && (
								<li className="footer-contact-line">
									<Phone size={14} aria-hidden="true" />
									<a href={telHref}>{phone}</a>
								</li>
							)}
							<li className="footer-contact-line">
								<Mail size={14} aria-hidden="true" />
								<a href={`mailto:${email}`}>{email}</a>
							</li>
							<li className="footer-contact-line">
								<MapPin size={14} aria-hidden="true" />
								<span>{address}</span>
							</li>
						</ul>
					</div>
				</div>

				<div className="footer-bottom">
					<p className="footer-copy">&copy; {year} Growthoton</p>
					<div className="footer-legal">
						<Link href="/privacy">Privacy</Link>
						<Link href="/terms">Terms</Link>
					</div>
				</div>
			</div>
		</footer>
	);
}
