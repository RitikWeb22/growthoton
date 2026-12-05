'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
	ArrowLeft,
	CheckCircle2,
	Globe,
	Mail,
	MapPin,
	MessageCircle,
	Phone,
	ShieldCheck,
} from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { InquiryForm } from '@/components/inquiry-form';
import { getMediaUrl, getTelUrl, getWhatsAppUrl } from '@/lib/marketplace-meta';

export function ContractorProfile() {
	const params = useParams();
	const key = typeof params?.id === 'string' ? params.id : Array.isArray(params?.id) ? params.id[0] : '';

	const result = usePocketbaseRecords('contractors', {
		recordKey: key,
	});
	const c = result.records[0];

	if (result.isLoading) {
		return (
			<section className="page-shell">
				<div className="container">
					<p>Loading business profile...</p>
				</div>
			</section>
		);
	}

	if (result.error) {
		return (
			<section className="page-shell">
				<div className="container">
					<div className="status-banner error" role="alert">
						Unable to load profile.{' '}
						<button type="button" onClick={() => void result.reload()} style={{ textDecoration: 'underline', background: 'none', border: 0 }}>
							Retry
						</button>
					</div>
				</div>
			</section>
		);
	}

	if (!c) {
		return (
			<section className="page-shell">
				<div className="container form-card" style={{ textAlign: 'center', maxWidth: 560, marginInline: 'auto' }}>
					<h1>Business Profile Not Found</h1>
					<p style={{ color: 'var(--ink-muted)', margin: '0.75rem 0 1.5rem' }}>
						This contractor listing may have been unpublished or moved.
					</p>
					<Link href="/contractors" className="btn-primary">
						<ArrowLeft size={16} />
						<span>Back to Contractor Directory</span>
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
		`Hello ${c.name}, I found your business on Growthoton and would like a project quote.`,
	);

	const servicesList = typeof c.services_offered === 'string' && c.services_offered.trim()
		? c.services_offered.split(/[\n,]+/).map((s: string) => s.trim()).filter(Boolean)
		: [];

	const locationsList = typeof c.service_locations === 'string' && c.service_locations.trim()
		? c.service_locations.split(/[\n,]+/).map((s: string) => s.trim()).filter(Boolean)
		: [c.location].filter(Boolean);

	return (
		<section className="page-shell">
			<div className="container">
				<div style={{ marginBottom: '1.25rem' }}>
					<Link href="/contractors" className="header-link">
						<ArrowLeft size={15} />
						<span>Back to Directory</span>
					</Link>
				</div>

				{coverUrl && (
					<div className="profile-cover">
						<img src={coverUrl} alt={`${c.name} cover`} />
					</div>
				)}

				<div className="profile-layout">
					<div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
							{logoUrl ? (
								<img
									src={logoUrl}
									alt={`${c.name} logo`}
									style={{ width: 64, height: 64, borderRadius: '0.65rem', objectFit: 'cover', border: '1px solid var(--line)' }}
								/>
							) : (
								<div className="contractor-logo-fallback" style={{ width: 64, height: 64, fontSize: '1.5rem' }}>
									{c.name?.charAt(0)?.toUpperCase() || 'C'}
								</div>
							)}
							<div>
								<div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
									<span className="eyebrow">{c.expand?.category?.name || 'Local Contractor'}</span>
									{c.verified === true && (
										<span
											style={{
												display: 'inline-flex',
												alignItems: 'center',
												gap: '0.25rem',
												fontSize: '0.75rem',
												fontWeight: 700,
												color: '#15803d',
												background: '#ecfdf5',
												padding: '0.2rem 0.55rem',
												borderRadius: '999px',
											}}
										>
											<ShieldCheck size={13} /> Verified Business
										</span>
									)}
								</div>
								<h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', marginTop: '0.25rem' }}>{c.name}</h1>
							</div>
						</div>

						<div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.75rem' }}>
							{telHref && (
								<a href={telHref} className="btn-outline">
									<Phone size={16} />
									<span>Call {c.phone}</span>
								</a>
							)}
							{waHref && (
								<a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
									<MessageCircle size={16} />
									<span>Chat on WhatsApp</span>
								</a>
							)}
							<a href="#inquiry" className="btn-primary">
								<span>Get a Quote</span>
							</a>
						</div>

						<div className="form-card" style={{ marginBottom: '1.75rem' }}>
							<h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>About the Business</h2>
							<p style={{ color: 'var(--ink-muted)', margin: 0, whiteSpace: 'pre-line' }}>
								{c.description || 'Contact this professional directly to discuss your project scope and timeline.'}
							</p>

							{servicesList.length > 0 && (
								<div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--line)' }}>
									<h3 style={{ fontSize: '1.05rem', marginBottom: '0.65rem' }}>Services Offered</h3>
									<div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
										{servicesList.map((srv: string) => (
											<span key={srv} className="hero-pill">
												<CheckCircle2 size={13} style={{ color: 'var(--red)' }} />
												{srv}
											</span>
										))}
									</div>
								</div>
							)}

							<div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--line)' }}>
								<h3 style={{ fontSize: '1.05rem', marginBottom: '0.65rem' }}>Service Locations</h3>
								<div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
									{locationsList.map((loc: string) => (
										<span key={loc} className="hero-pill">
											<MapPin size={13} style={{ color: 'var(--slate)' }} />
											{loc}
										</span>
									))}
								</div>
							</div>

							{(c.email || c.website) && (
								<div
									style={{
										marginTop: '1.5rem',
										paddingTop: '1.25rem',
										borderTop: '1px solid var(--line)',
										display: 'flex',
										flexWrap: 'wrap',
										gap: '1.25rem',
										fontSize: '0.9rem',
									}}
								>
									{c.email && (
										<a href={`mailto:${c.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--slate)' }}>
											<Mail size={15} />
											{c.email}
										</a>
									)}
									{c.website && (
										<a href={c.website} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--slate)' }}>
											<Globe size={15} />
											Visit Business Website
										</a>
									)}
								</div>
							)}
						</div>

						<div>
							<h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Project Portfolio</h2>
							{c.portfolio?.length ? (
								<div className="portfolio-grid">
									{c.portfolio.map((file: string) => {
										const url = getMediaUrl(file) || '';
										return (
											<a key={file} href={url} target="_blank" rel="noreferrer">
												<img src={url} alt={`${c.name} portfolio`} loading="lazy" />
											</a>
										);
									})}
								</div>
							) : (
								<p style={{ color: 'var(--ink-muted)' }}>No portfolio photos uploaded yet.</p>
							)}
						</div>
					</div>

					<aside id="inquiry" className="form-card" style={{ position: 'sticky', top: '96px' }}>
						<span className="eyebrow">Request Quotation</span>
						<h2 style={{ fontSize: '1.4rem', margin: '0.35rem 0 0.5rem' }}>Send Inquiry to {c.name}</h2>
						<p style={{ fontSize: '0.875rem', color: 'var(--ink-muted)', marginBottom: '1.25rem' }}>
							Share your requirements and timeline to receive a direct response.
						</p>
						<InquiryForm kind="leads" contractor={c.id} />
					</aside>
				</div>
			</div>
		</section>
	);
}
