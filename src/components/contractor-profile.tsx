'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
	ArrowLeft,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Expand,
	Globe,
	Mail,
	MapPin,
	MessageCircle,
	Phone,
	ShieldCheck,
	X,
} from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { InquiryForm } from '@/components/inquiry-form';
import { getMediaUrl, getTelUrl, getWhatsAppUrl } from '@/lib/marketplace-meta';

function PortfolioLightbox({
	images,
	index,
	businessName,
	onClose,
	onSelect,
}: {
	images: string[];
	index: number;
	businessName: string;
	onClose: () => void;
	onSelect: (nextIndex: number) => void;
}) {
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose();
			if (e.key === 'ArrowRight') onSelect((index + 1) % images.length);
			if (e.key === 'ArrowLeft') onSelect((index - 1 + images.length) % images.length);
		};
		window.addEventListener('keydown', onKeyDown);

		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener('keydown', onKeyDown);
		};
	}, [images.length, index, onClose, onSelect]);

	if (!mounted || !images[index]) return null;

	return createPortal(
		<div
			className="lb-backdrop"
			role="dialog"
			aria-modal="true"
			aria-label={`${businessName} project photo ${index + 1} of ${images.length}`}
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose();
			}}
		>
			<div className="lb-topbar">
				<div className="lb-meta">
					<strong>{businessName}</strong>
					<span>
						{index + 1} / {images.length}
					</span>
				</div>
				<button type="button" className="lb-close" onClick={onClose} aria-label="Close gallery">
					<X size={20} aria-hidden="true" />
				</button>
			</div>

			<div className="lb-stage">
				{images.length > 1 && (
					<button
						type="button"
						className="lb-nav lb-prev"
						onClick={() => onSelect((index - 1 + images.length) % images.length)}
						aria-label="Previous photo"
					>
						<ChevronLeft size={24} aria-hidden="true" />
					</button>
				)}

				<figure className="lb-figure">
					<img key={images[index]} src={images[index]} alt={`${businessName} project ${index + 1}`} />
				</figure>

				{images.length > 1 && (
					<button
						type="button"
						className="lb-nav lb-next"
						onClick={() => onSelect((index + 1) % images.length)}
						aria-label="Next photo"
					>
						<ChevronRight size={24} aria-hidden="true" />
					</button>
				)}
			</div>

			{images.length > 1 && (
				<div className="lb-thumbs" role="tablist" aria-label="Choose project photo">
					{images.map((url, idx) => (
						<button
							key={`${url}-${idx}`}
							type="button"
							role="tab"
							aria-selected={idx === index}
							aria-label={`View photo ${idx + 1}`}
							className={`lb-thumb${idx === index ? ' is-active' : ''}`}
							onClick={() => onSelect(idx)}
						>
							<img src={url} alt="" />
						</button>
					))}
				</div>
			)}
		</div>,
		document.body,
	);
}

function parseServiceLocations(raw?: string | null, fallback?: string | null): string[] {
	const value = typeof raw === 'string' ? raw.trim() : '';
	if (!value) {
		return fallback ? [fallback.trim()].filter(Boolean) : [];
	}
	// Split explicitly on newlines or semicolons first
	const byLine = value
		.split(/[\n;]+/)
		.map((s) => s.trim())
		.filter(Boolean);

	const results: string[] = [];
	const addressHint =
		/\b(plot|flat|house|h\.?\s*no|shop|office|floor|gali|street|st\.?|road|rd\.?|marg|lane|sector|block|pocket|phase|nagar|vihar|colony|enclave|extn|extension|near|opp|opposite|behind|tower|complex|market|bazaar|bazar|building|chowk|main|\d{6})\b/i;

	for (const line of byLine) {
		if (!line.includes(',')) {
			results.push(line);
			continue;
		}
		// Keep full street addresses intact instead of shattering commas into separate pills
		if (addressHint.test(line) || /\d/.test(line)) {
			results.push(line);
		} else {
			// Short comma-separated city list like "Delhi, Noida, Gurugram"
			const parts = line
				.split(',')
				.map((s) => s.trim())
				.filter(Boolean);
			results.push(...parts);
		}
	}
	return results;
}

function normalizeWebsiteUrl(raw?: string | null): string | null {
	if (!raw || typeof raw !== 'string') return null;
	const trimmed = raw.trim();
	if (!trimmed) return null;
	return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function ContractorProfile() {
	const params = useParams();
	const key = typeof params?.id === 'string' ? params.id : Array.isArray(params?.id) ? params.id[0] : '';

	const result = usePocketbaseRecords('contractors', {
		recordKey: key,
	});
	const c = result.records[0];
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const [coverFailed, setCoverFailed] = useState(false);
	const [logoFailed, setLogoFailed] = useState(false);

	if (result.isLoading) {
		return (
			<main className="ml-loader is-static" aria-busy="true" aria-label="Loading specialist profile">
				<div className="ml-loader-glow" />

				<div className="ml-loader-top">
					<span className="ml-chip">Verified specialist</span>
					<span className="ml-loader-meta">Loading profile</span>
				</div>

				<div className="ml-loader-center">
					<div className="ml-loader-brand">
						<span className="ml-loader-logo">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img src="/logo.png" alt="" width={44} height={44} />
						</span>
						<span>Growthoton</span>
					</div>
					<p className="ml-loader-sub">Fetching specialist details &amp; portfolio</p>
				</div>

				<div className="ml-loader-bottom">
					<div className="ml-loader-track">
						<span className="ml-loader-fill is-indeterminate" />
					</div>
					<div className="ml-loader-foot">
						<span>Loading profile</span>
						<span className="ml-loader-pct">···</span>
					</div>
				</div>
			</main>
		);
	}

	if (result.error) {
		return (
			<section className="cdp-shell">
				<div className="container">
					<div className="cd-error" role="alert">
						<span>Unable to load profile right now.</span>
						<button type="button" onClick={() => void result.reload()}>
							Retry
						</button>
					</div>
				</div>
			</section>
		);
	}

	if (!c) {
		return (
			<section className="cdp-shell">
				<div className="container cdp-not-found">
					<h1 className="cd-display">Profile not found</h1>
					<p>This specialist listing may have been unpublished or moved.</p>
					<Link href="/contractors" className="cd-btn cd-btn-primary">
						Back to specialists
					</Link>
				</div>
			</section>
		);
	}

	const coverUrl = getMediaUrl(c.cover_image) || getMediaUrl(c.portfolio?.[0]);
	const logoUrl = getMediaUrl(c.logo);
	const telHref = getTelUrl(c.phone);
	const waHref = getWhatsAppUrl(
		c.whatsapp || c.phone,
		`Hello ${c.name}, I found your profile on Growthoton and would like a project quote.`,
	);

	const servicesList =
		typeof c.services_offered === 'string' && c.services_offered.trim()
			? c.services_offered
					.split(/[\n,]+/)
					.map((s: string) => s.trim())
					.filter(Boolean)
			: [];

	const locationsList = parseServiceLocations(c.service_locations, c.location);
	const pincodesList =
		typeof c.service_pincodes === 'string' && c.service_pincodes.trim()
			? c.service_pincodes
					.split(/[\s,;]+/)
					.map((p: string) => p.replace(/\D/g, '').trim())
					.filter((p: string) => p.length === 6)
			: [];
	const websiteUrl = normalizeWebsiteUrl(c.website);

	const portfolioUrls: string[] = Array.isArray(c.portfolio)
		? c.portfolio.map((file: string) => getMediaUrl(file)).filter((u: string | null): u is string => Boolean(u))
		: [];

	return (
		<main className="cd cdp-shell">
			<div className="container">
				<div className="cdp-back-row">
					<Link href="/contractors" className="cdp-back-link">
						<ArrowLeft size={15} aria-hidden="true" />
						<span>All specialists</span>
					</Link>
				</div>

				{/* Profile Header Card */}
				<header className="cdp-header-card">
					{coverUrl && !coverFailed ? (
						<div className="cdp-cover">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={coverUrl}
								alt={`${c.name} cover`}
								onError={() => setCoverFailed(true)}
							/>
						</div>
					) : null}

					<div className="cdp-header-body">
						<div className="cdp-identity">
							{logoUrl && !logoFailed ? (
								/* eslint-disable-next-line @next/next/no-img-element */
								<img
									src={logoUrl}
									alt={`${c.name} logo`}
									className="cdp-logo"
									onError={() => setLogoFailed(true)}
								/>
							) : (
								<div className="cdp-logo-fallback" aria-hidden="true">
									{c.name?.charAt(0)?.toUpperCase() || 'S'}
								</div>
							)}

							<div className="cdp-identity-text">
								<div className="cdp-badges">
									<span className="cdp-cat-pill">{c.expand?.category?.name || 'Local specialist'}</span>
									{c.verified === true ? (
										<span className="cdp-verified-pill">
											<ShieldCheck size={13} aria-hidden="true" />
											<span>Verified specialist</span>
										</span>
									) : null}
								</div>

								<h1 className="cd-display cdp-title">{c.name}</h1>

								{c.location || c.pincode ? (
									<p className="cdp-location">
										<MapPin size={14} aria-hidden="true" />
										<span>
											{c.location}
											{c.pincode ? ` · ${c.pincode}` : ''}
										</span>
									</p>
								) : null}
							</div>
						</div>

						<div className="cdp-actions">
							{telHref ? (
								<a href={telHref} className="cd-btn cd-btn-ghost">
									<Phone size={15} aria-hidden="true" />
									<span>{c.phone}</span>
								</a>
							) : null}
							{waHref ? (
								<a href={waHref} target="_blank" rel="noopener noreferrer" className="cd-btn cd-btn-ghost cdp-wa-btn">
									<MessageCircle size={15} aria-hidden="true" />
									<span>WhatsApp</span>
								</a>
							) : null}
							<a href="#inquiry" className="cd-btn cd-btn-primary">
								Request quote
							</a>
						</div>
					</div>
				</header>

				{/* 2-Column Content Split */}
				<div className="cdp-layout">
					<div className="cdp-main">
						<section className="cdp-card" aria-labelledby="cdp-about-title">
							<h2 id="cdp-about-title" className="cd-display cdp-card-heading">
								About this practice
							</h2>
							<p className="cdp-desc">
								{c.description ||
									'Contact this specialist directly to discuss your project scope and timeline.'}
							</p>

							{servicesList.length > 0 && (
								<div className="cdp-subblock">
									<h3>Services offered</h3>
									<div className="cdp-pill-list">
										{servicesList.map((srv: string) => (
											<span key={srv} className="cdp-pill">
												<CheckCircle2 size={13} aria-hidden="true" />
												<span>{srv}</span>
											</span>
										))}
									</div>
								</div>
							)}

							<div className="cdp-subblock">
								<h3>Service locations</h3>
								<div className="cdp-pill-list">
									{locationsList.map((loc: string) => (
										<span key={loc} className="cdp-pill cdp-pill-loc">
											<MapPin size={13} aria-hidden="true" />
											<span>{loc}</span>
										</span>
									))}
								</div>
							</div>

							{pincodesList.length > 0 && (
								<div className="cdp-subblock">
									<h3>Served PIN codes</h3>
									<div className="cdp-pill-list">
										{pincodesList.map((pin: string) => (
											<span key={pin} className="cdp-pill cdp-pill-loc" style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}>
												{pin}
											</span>
										))}
									</div>
								</div>
							)}

							{(c.email || websiteUrl) && (
								<div className="cdp-contact-links">
									{c.email && (
										<a href={`mailto:${c.email}`}>
											<Mail size={15} aria-hidden="true" />
											<span>{c.email}</span>
										</a>
									)}
									{websiteUrl && (
										<a href={websiteUrl} target="_blank" rel="noopener noreferrer">
											<Globe size={15} aria-hidden="true" />
											<span>Visit website</span>
										</a>
									)}
								</div>
							)}
						</section>

						<section className="cdp-card" aria-labelledby="cdp-portfolio-title">
							<div className="cdp-portfolio-head">
								<h2 id="cdp-portfolio-title" className="cd-display cdp-card-heading">
									Project portfolio
								</h2>
								{portfolioUrls.length > 0 && (
									<span className="cdp-photo-count">
										{portfolioUrls.length} {portfolioUrls.length === 1 ? 'photo' : 'photos'}
									</span>
								)}
							</div>

							{portfolioUrls.length > 0 ? (
								<div className={`pf-grid${portfolioUrls.length >= 3 ? ' pf-grid-featured' : ''}`}>
									{portfolioUrls.map((url, idx) => (
										<button
											key={`${url}-${idx}`}
											type="button"
											className={`pf-tile${idx === 0 && portfolioUrls.length >= 3 ? ' pf-tile-lead' : ''}`}
											onClick={() => setLightboxIndex(idx)}
											aria-label={`Open ${c.name} project photo ${idx + 1} in gallery`}
										>
											<img src={url} alt={`${c.name} completed project ${idx + 1}`} loading="lazy" />
											<span className="pf-overlay" aria-hidden="true">
												<span className="pf-zoom-pill">
													<Expand size={14} />
													<span>View</span>
												</span>
											</span>
										</button>
									))}
								</div>
							) : (
								<p className="cdp-empty-note">No portfolio photos uploaded yet.</p>
							)}
						</section>
					</div>

					<aside id="inquiry" className="cdp-card cdp-inquiry">
						<h2 className="cd-display cdp-inquiry-title">Request a quote from {c.name}</h2>
						<p className="cdp-inquiry-sub">
							Share your requirements and timeline to receive a direct response.
						</p>
						<InquiryForm kind="leads" contractor={c.id} />
					</aside>
				</div>
			</div>

			{lightboxIndex !== null && (
				<PortfolioLightbox
					images={portfolioUrls}
					index={lightboxIndex}
					businessName={c.name}
					onClose={() => setLightboxIndex(null)}
					onSelect={(next) => setLightboxIndex(next)}
				/>
			)}
		</main>
	);
}
