'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Instagram, Linkedin, MessageCircle, Share2 } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { DEFAULT_SITE_CONFIG, getTelUrl, getWhatsAppUrl } from '@/lib/marketplace-meta';

export function SiteFooter() {
	const pathname = usePathname();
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

	return (
		<footer className="ml-footer">
			<div className="ml-footer-inner">
				<div className="ml-footer-grid">
					<div>
						<Link href="/" className="ml-footer-brand">
							<span className="ml-logo-mark" aria-hidden="true">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src="/logo.png" alt="" width={28} height={28} />
							</span>
							<span>Growthoton</span>
						</Link>
						<p className="ml-footer-desc">
							Curated local home &amp; construction specialists matched by trade, PIN code, and project
							scope across India.
						</p>
						<Link href="/quote" className="ml-footer-cta">
							<span>Request a quote</span>
							<span className="ml-cta-sq" aria-hidden="true">
								›
							</span>
						</Link>
						<div className="ml-footer-social">
							{instagram && (
								<a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
									<Instagram size={14} />
								</a>
							)}
							{linkedin && (
								<a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
									<Linkedin size={14} />
								</a>
							)}
							{twitter && (
								<a href={twitter} target="_blank" rel="noopener noreferrer" aria-label="X">
									<Share2 size={14} />
								</a>
							)}
							{waHref && (
								<a href={waHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
									<MessageCircle size={14} />
								</a>
							)}
						</div>
					</div>

					<div className="ml-footer-col">
						<h4>Marketplace</h4>
						<ul className="ml-footer-links">
							<li>
								<Link href="/services">Services</Link>
							</li>
							<li>
								<Link href="/contractors">Contractors</Link>
							</li>
							<li>
								<Link href="/quote">Request quote</Link>
							</li>
							<li>
								<Link href="/register">List your practice</Link>
							</li>
							<li>
								<Link href="/about">About</Link>
							</li>
						</ul>
					</div>

					<div className="ml-footer-col">
						<h4>Core Trades</h4>
						<ul className="ml-footer-links">
							<li>
								<Link href="/contractors?q=Interior">Interior Work</Link>
							</li>
							<li>
								<Link href="/contractors?q=Aluminium">Aluminium &amp; Glass</Link>
							</li>
							<li>
								<Link href="/contractors?q=Fabrication">Fabrication Work</Link>
							</li>
							<li>
								<Link href="/contractors?q=Carpentry">Carpentry Work</Link>
							</li>
							<li>
								<Link href="/contractors?q=Waterproofing">Waterproofing</Link>
							</li>
							<li>
								<Link href="/marketing">Digital marketing</Link>
							</li>
						</ul>
					</div>

					<div className="ml-footer-col">
						<h4>Contact</h4>
						<ul className="ml-footer-links">
							{telHref && (
								<li>
									<a href={telHref}>{phone}</a>
								</li>
							)}
							{email && (
								<li>
									<a href={`mailto:${email}`}>{email}</a>
								</li>
							)}
							{address && (
								<li>
									<span>{address}</span>
								</li>
							)}
							<li>
								<Link href="/contact">Contact page</Link>
							</li>
						</ul>
					</div>
				</div>

				<div className="ml-footer-bottom">
					<span>© {year} Growthoton. All rights reserved.</span>
					<div className="ml-footer-legal">
						<Link href="/privacy">Privacy</Link>
						<Link href="/terms">Terms</Link>
						<Link href="/login">Admin</Link>
					</div>
				</div>
			</div>
		</footer>
	);
}
