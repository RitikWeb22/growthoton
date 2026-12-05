'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import {
	CheckCircle2,
	Edit3,
	ExternalLink,
	ImagePlus,
	MapPin,
	Plus,
	Search,
	ShieldCheck,
	Star,
	Trash2,
	X,
} from 'lucide-react';
import type { DbRecord, usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { CATEGORY_ICON_MAP, getCategoryIcon, getMediaUrl, slugify } from '@/lib/marketplace-meta';
import {
	AdminButton,
	AdminInput,
	AdminSelect,
	AdminTextarea,
	ConfirmDialog,
	Field,
	FormErrorBanner,
	FormSection,
	Modal,
} from './shared';

function ContractorFormModal({
	editing,
	categories,
	onClose,
	onSave,
}: {
	editing: DbRecord | null;
	categories: DbRecord[];
	onClose: () => void;
	onSave: (formData: FormData, editingId?: string) => Promise<void>;
}) {
	const [name, setName] = useState(String(editing?.name || ''));
	const [slug, setSlug] = useState(String(editing?.slug || ''));
	const [slugTouched, setSlugTouched] = useState(Boolean(editing?.slug));
	const [category, setCategory] = useState(
		typeof editing?.category === 'string' ? editing.category : String(editing?.expand?.category?.id || ''),
	);
	const [location, setLocation] = useState(String(editing?.location || ''));
	const [phone, setPhone] = useState(String(editing?.phone || ''));
	const [whatsapp, setWhatsapp] = useState(String(editing?.whatsapp || ''));
	const [email, setEmail] = useState(String(editing?.email || ''));
	const [website, setWebsite] = useState(String(editing?.website || ''));
	const [servicesOffered, setServicesOffered] = useState(String(editing?.services_offered || ''));
	const [serviceLocations, setServiceLocations] = useState(String(editing?.service_locations || ''));
	const [description, setDescription] = useState(String(editing?.description || ''));
	const [published, setPublished] = useState(editing ? Boolean(editing.published) : true);
	const [verified, setVerified] = useState(Boolean(editing?.verified));
	const [featured, setFeatured] = useState(Boolean(editing?.featured));
	const [tab, setTab] = useState<'details' | 'media'>('details');

	// Media state
	const [existingLogo, setExistingLogo] = useState<string>(String(editing?.logo || ''));
	const [logoFile, setLogoFile] = useState<File | null>(null);
	const [logoPreview, setLogoPreview] = useState<string | null>(null);

	const [existingCover, setExistingCover] = useState<string>(String(editing?.cover_image || ''));
	const [coverFile, setCoverFile] = useState<File | null>(null);
	const [coverPreview, setCoverPreview] = useState<string | null>(null);

	const [existingPortfolio, setExistingPortfolio] = useState<string[]>(
		Array.isArray(editing?.portfolio) ? editing.portfolio.filter((x): x is string => typeof x === 'string') : [],
	);
	const [newPortfolioFiles, setNewPortfolioFiles] = useState<File[]>([]);
	const [newPortfolioPreviews, setNewPortfolioPreviews] = useState<string[]>([]);

	const [busy, setBusy] = useState(false);
	const [formError, setFormError] = useState('');

	useEffect(() => {
		return () => {
			if (logoPreview) URL.revokeObjectURL(logoPreview);
			if (coverPreview) URL.revokeObjectURL(coverPreview);
			newPortfolioPreviews.forEach((u) => URL.revokeObjectURL(u));
		};
	}, [logoPreview, coverPreview, newPortfolioPreviews]);

	function handleNameChange(value: string) {
		setName(value);
		if (!slugTouched) {
			setSlug(slugify(value));
		}
	}

	function handleLogoSelect(e: ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0] || null;
		if (logoPreview) URL.revokeObjectURL(logoPreview);
		setLogoFile(file);
		setLogoPreview(file ? URL.createObjectURL(file) : null);
	}

	function handleCoverSelect(e: ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0] || null;
		if (coverPreview) URL.revokeObjectURL(coverPreview);
		setCoverFile(file);
		setCoverPreview(file ? URL.createObjectURL(file) : null);
	}

	function handlePortfolioSelect(e: ChangeEvent<HTMLInputElement>) {
		const files = Array.from(e.target.files || []);
		if (files.length === 0) return;
		setNewPortfolioFiles((prev) => [...prev, ...files]);
		setNewPortfolioPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
		e.target.value = '';
	}

	function removeNewPortfolio(index: number) {
		URL.revokeObjectURL(newPortfolioPreviews[index]);
		setNewPortfolioFiles((prev) => prev.filter((_, i) => i !== index));
		setNewPortfolioPreviews((prev) => prev.filter((_, i) => i !== index));
	}

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setFormError('');

		if (!name.trim()) {
			setFormError('Business name is required.');
			return;
		}
		if (!location.trim()) {
			setFormError('Primary location is required.');
			return;
		}

		setBusy(true);
		const fd = new FormData();
		fd.set('name', name.trim());
		fd.set('slug', slug.trim() || slugify(name.trim()));
		fd.set('category', category);
		fd.set('location', location.trim());
		fd.set('phone', phone.trim());
		fd.set('whatsapp', whatsapp.trim());
		fd.set('email', email.trim());
		fd.set('website', website.trim());
		fd.set('services_offered', servicesOffered.trim());
		fd.set('service_locations', serviceLocations.trim());
		fd.set('description', description.trim());
		fd.set('published', published ? 'true' : 'false');
		fd.set('verified', verified ? 'true' : 'false');
		fd.set('featured', featured ? 'true' : 'false');

		if (logoFile) {
			fd.set('logo', logoFile);
		} else if (editing?.logo && !existingLogo) {
			fd.set('clear_logo', 'true');
		}

		if (coverFile) {
			fd.set('cover_image', coverFile);
		} else if (editing?.cover_image && !existingCover) {
			fd.set('clear_cover_image', 'true');
		}

		fd.set('existing_portfolio', JSON.stringify(existingPortfolio));
		for (const file of newPortfolioFiles) {
			fd.append('portfolio', file);
		}

		try {
			await onSave(fd, editing?.id);
			onClose();
		} catch (err) {
			setFormError(err instanceof Error ? err.message : 'Unable to save contractor profile.');
		} finally {
			setBusy(false);
		}
	}

	const activeLogoUrl = logoPreview || getMediaUrl(existingLogo);
	const activeCoverUrl = coverPreview || getMediaUrl(existingCover);

	return (
		<Modal title={editing ? `Edit ${editing.name}` : 'New contractor'} onClose={onClose} maxWidth="max-w-2xl">
			<form className="space-y-5" onSubmit={handleSubmit} noValidate>
				<FormErrorBanner message={formError} />

				<div className="flex items-center gap-1 border-b border-slate-200 -mt-1">
					{[
						{ id: 'details' as const, label: 'Basic details' },
						{
							id: 'media' as const,
							label: `Media & advanced${existingPortfolio.length + newPortfolioFiles.length > 0 ? ` (${existingPortfolio.length + newPortfolioFiles.length})` : ''}`,
						},
					].map((t) => (
						<button
							key={t.id}
							type="button"
							onClick={() => setTab(t.id)}
							className={`px-3.5 py-2 text-xs font-semibold border-b-2 -mb-px transition-colors ${
								tab === t.id
									? 'border-[#0a58ca] text-[#0a58ca]'
									: 'border-transparent text-slate-500 hover:text-slate-800'
							}`}
						>
							{t.label}
						</button>
					))}
				</div>

				{tab === 'details' ? (
					<div className="space-y-4">
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<Field label="Business name" htmlFor="c-name" required>
								<AdminInput
									id="c-name"
									value={name}
									onChange={(e) => handleNameChange(e.target.value)}
									placeholder="Apex Civil Works"
									required
								/>
							</Field>
							<Field label="Trade category" htmlFor="c-category">
								<AdminSelect id="c-category" value={category} onChange={(e) => setCategory(e.target.value)}>
									<option value="">Select category</option>
									{categories.map((cat) => (
										<option key={cat.id} value={cat.id}>
											{cat.name}
										</option>
									))}
								</AdminSelect>
							</Field>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<Field label="City / location" htmlFor="c-location" required>
								<AdminInput
									id="c-location"
									value={location}
									onChange={(e) => setLocation(e.target.value)}
									placeholder="Delhi NCR"
									required
								/>
							</Field>
							<Field label="Phone number" htmlFor="c-phone">
								<AdminInput
									id="c-phone"
									value={phone}
									onChange={(e) => setPhone(e.target.value)}
									placeholder="+91 98765 43210"
								/>
							</Field>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<Field label="WhatsApp number" htmlFor="c-whatsapp">
								<AdminInput
									id="c-whatsapp"
									value={whatsapp}
									onChange={(e) => setWhatsapp(e.target.value)}
									placeholder="+919876543210"
								/>
							</Field>
							<Field label="Email address" htmlFor="c-email">
								<AdminInput
									id="c-email"
									type="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									placeholder="contact@company.in"
								/>
							</Field>
						</div>

						<Field label="Services offered" htmlFor="c-services" hint="Comma-separated specialties">
							<AdminInput
								id="c-services"
								value={servicesOffered}
								onChange={(e) => setServicesOffered(e.target.value)}
								placeholder="Turnkey Construction, Modular Kitchens, Remodeling"
							/>
						</Field>

						<Field label="About the business" htmlFor="c-description">
							<AdminTextarea
								id="c-description"
								rows={3}
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								placeholder="Brief summary of experience, specialties, and typical project scope"
							/>
						</Field>

						<div className="grid grid-cols-3 gap-2.5 pt-1">
							{[
								{ label: 'Published', sub: 'Visible on site', checked: published, set: setPublished },
								{ label: 'Verified', sub: 'Shows badge', checked: verified, set: setVerified },
								{ label: 'Featured', sub: 'Top placement', checked: featured, set: setFeatured },
							].map((item) => (
								<label
									key={item.label}
									className={`flex items-start gap-2.5 rounded-lg border p-2.5 cursor-pointer transition-colors ${
										item.checked
											? 'bg-[#f4f8ff] border-[#0a58ca]/35'
											: 'bg-white border-slate-200 hover:border-slate-300'
									}`}
								>
									<input
										type="checkbox"
										checked={item.checked}
										onChange={(e) => item.set(e.target.checked)}
										className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0a58ca]"
									/>
									<div>
										<div className="text-xs font-semibold text-slate-900">{item.label}</div>
										<div className="text-[11px] text-slate-500">{item.sub}</div>
									</div>
								</label>
							))}
						</div>
					</div>
				) : (
					<div className="space-y-4">
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							{/* Logo Upload */}
							<div className="bg-slate-50/70 border border-slate-200/90 rounded-lg p-3 space-y-2.5">
								<div className="flex items-center justify-between">
									<span className="text-xs font-semibold text-slate-700">Business logo</span>
									{activeLogoUrl && (
										<button
											type="button"
											onClick={() => {
												setLogoFile(null);
												if (logoPreview) URL.revokeObjectURL(logoPreview);
												setLogoPreview(null);
												setExistingLogo('');
											}}
											className="text-[11px] font-medium text-rose-600 hover:underline"
										>
											Remove
										</button>
									)}
								</div>
								<div className="flex items-center gap-3">
									{activeLogoUrl ? (
										<img
											src={activeLogoUrl}
											alt="Logo preview"
											className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
										/>
									) : (
										<div className="w-12 h-12 rounded-lg bg-white border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
											<ImagePlus size={16} aria-hidden="true" />
										</div>
									)}
									<label className="text-xs font-semibold text-[#0a58ca] hover:underline cursor-pointer">
										<span>{activeLogoUrl ? 'Replace' : 'Upload logo'}</span>
										<input type="file" accept="image/*" onChange={handleLogoSelect} className="sr-only" />
									</label>
								</div>
							</div>

							{/* Cover Upload */}
							<div className="bg-slate-50/70 border border-slate-200/90 rounded-lg p-3 space-y-2.5">
								<div className="flex items-center justify-between">
									<span className="text-xs font-semibold text-slate-700">Cover photo</span>
									{activeCoverUrl && (
										<button
											type="button"
											onClick={() => {
												setCoverFile(null);
												if (coverPreview) URL.revokeObjectURL(coverPreview);
												setCoverPreview(null);
												setExistingCover('');
											}}
											className="text-[11px] font-medium text-rose-600 hover:underline"
										>
											Remove
										</button>
									)}
								</div>
								<div className="flex items-center gap-3">
									{activeCoverUrl ? (
										<img
											src={activeCoverUrl}
											alt="Cover preview"
											className="w-20 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
										/>
									) : (
										<div className="w-20 h-12 rounded-lg bg-white border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
											<ImagePlus size={16} aria-hidden="true" />
										</div>
									)}
									<label className="text-xs font-semibold text-[#0a58ca] hover:underline cursor-pointer">
										<span>{activeCoverUrl ? 'Replace' : 'Upload cover'}</span>
										<input type="file" accept="image/*" onChange={handleCoverSelect} className="sr-only" />
									</label>
								</div>
							</div>
						</div>

						{/* Portfolio Images */}
						<div className="bg-slate-50/70 border border-slate-200/90 rounded-lg p-3 space-y-2.5">
							<div className="flex items-center justify-between">
								<span className="text-xs font-semibold text-slate-700">
									Portfolio photos ({existingPortfolio.length + newPortfolioFiles.length})
								</span>
								<label className="inline-flex items-center gap-1 text-xs font-semibold text-[#0a58ca] hover:underline cursor-pointer">
									<ImagePlus size={13} aria-hidden="true" />
									<span>Add photos</span>
									<input type="file" accept="image/*" multiple onChange={handlePortfolioSelect} className="sr-only" />
								</label>
							</div>

							{existingPortfolio.length + newPortfolioPreviews.length > 0 && (
								<div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
									{existingPortfolio.map((src) => {
										const url = getMediaUrl(src);
										return (
											<div key={src} className="relative aspect-square rounded-md overflow-hidden border border-slate-200">
												{url && <img src={url} alt="" className="w-full h-full object-cover" />}
												<button
													type="button"
													onClick={() => setExistingPortfolio((prev) => prev.filter((item) => item !== src))}
													aria-label="Remove portfolio photo"
													className="absolute top-1 right-1 p-0.5 rounded bg-slate-900/75 text-white hover:bg-rose-600 transition-colors"
												>
													<X size={12} />
												</button>
											</div>
										);
									})}
									{newPortfolioPreviews.map((url, idx) => (
										<div key={url} className="relative aspect-square rounded-md overflow-hidden border border-[#0a58ca]/40">
											<img src={url} alt="" className="w-full h-full object-cover" />
											<button
												type="button"
												onClick={() => removeNewPortfolio(idx)}
												aria-label="Remove new photo"
												className="absolute top-1 right-1 p-0.5 rounded bg-slate-900/75 text-white hover:bg-rose-600 transition-colors"
											>
												<X size={12} />
											</button>
										</div>
									))}
								</div>
							)}
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<Field label="Service areas" htmlFor="c-locations" hint="Comma-separated neighborhoods">
								<AdminInput
									id="c-locations"
									value={serviceLocations}
									onChange={(e) => setServiceLocations(e.target.value)}
									placeholder="South Delhi, Gurugram, Noida"
								/>
							</Field>
							<Field label="Website URL" htmlFor="c-website">
								<AdminInput
									id="c-website"
									type="url"
									value={website}
									onChange={(e) => setWebsite(e.target.value)}
									placeholder="https://company.in"
								/>
							</Field>
						</div>

						<Field
							label="Custom URL slug"
							htmlFor="c-slug"
							hint={`/contractors/${slug || slugify(name) || 'business-slug'}`}
						>
							<AdminInput
								id="c-slug"
								value={slug}
								onChange={(e) => {
									setSlugTouched(true);
									setSlug(e.target.value);
								}}
								placeholder="apex-civil-works"
							/>
						</Field>
					</div>
				)}

				<div className="flex justify-end gap-2 pt-3 border-t border-slate-200/80">
					<AdminButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
						Cancel
					</AdminButton>
					<AdminButton type="submit" variant="primary" loading={busy}>
						{editing ? 'Save changes' : 'Create contractor'}
					</AdminButton>
				</div>
			</form>
		</Modal>
	);
}

export function ContractorsManager({
	records,
	categories,
	notify,
}: {
	records: ReturnType<typeof usePocketbaseRecords>;
	categories: DbRecord[];
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'verified' | 'featured'>('all');
	const [categoryFilter, setCategoryFilter] = useState('');
	const [editingId, setEditingId] = useState<string | null>(null);
	const [modalOpen, setModalOpen] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<DbRecord | null>(null);
	const [deleting, setDeleting] = useState(false);

	const editing = editingId ? records.records.find((r) => r.id === editingId) || null : null;

	const counts = {
		all: records.records.length,
		published: records.records.filter((r) => Boolean(r.published)).length,
		verified: records.records.filter((r) => Boolean(r.verified)).length,
		featured: records.records.filter((r) => Boolean(r.featured)).length,
	};

	const filtered = records.records.filter((r) => {
		if (statusFilter === 'published' && !r.published) return false;
		if (statusFilter === 'verified' && !r.verified) return false;
		if (statusFilter === 'featured' && !r.featured) return false;
		const catId = typeof r.category === 'string' ? r.category : r.expand?.category?.id;
		if (categoryFilter && catId !== categoryFilter) return false;
		const q = search.trim().toLowerCase();
		if (!q) return true;
		return (
			String(r.name || '').toLowerCase().includes(q) ||
			String(r.location || '').toLowerCase().includes(q) ||
			String(r.expand?.category?.name || '').toLowerCase().includes(q)
		);
	});

	async function handleSave(fd: FormData, id?: string) {
		if (id) {
			await records.update(id, fd);
			notify('success', 'Contractor profile updated.');
		} else {
			await records.create(fd);
			notify('success', 'Contractor profile created.');
		}
	}

	async function toggleFlag(rec: DbRecord, field: 'published' | 'verified' | 'featured') {
		try {
			await records.update(rec.id, { [field]: !rec[field] });
			notify('success', `Updated ${field} for ${rec.name}.`);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to update status.');
		}
	}

	async function confirmDelete() {
		if (!deleteTarget) return;
		setDeleting(true);
		try {
			await records.remove(deleteTarget.id);
			notify('success', `Deleted ${deleteTarget.name}.`);
			setDeleteTarget(null);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to delete contractor.');
		} finally {
			setDeleting(false);
		}
	}

	const hasFilters = Boolean(search || categoryFilter || statusFilter !== 'all');

	return (
		<div className="space-y-4">
			{/* Compact KPI filter strip */}
			<div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
				{[
					{ key: 'all' as const, label: 'Total contractors', count: counts.all },
					{ key: 'published' as const, label: 'Live listings', count: counts.published },
					{ key: 'verified' as const, label: 'Verified pros', count: counts.verified },
					{ key: 'featured' as const, label: 'Featured', count: counts.featured },
				].map((stat) => {
					const active = statusFilter === stat.key;
					return (
						<button
							key={stat.key}
							type="button"
							onClick={() => setStatusFilter(stat.key)}
							className={`text-left rounded-xl border px-4 py-3 transition-all ${
								active
									? 'bg-[#0b2140] border-[#0b2140] text-white shadow-sm'
									: 'bg-white border-slate-200/80 text-slate-900 hover:border-slate-300'
							}`}
						>
							<div className={`text-[11px] font-medium ${active ? 'text-slate-300' : 'text-slate-500'}`}>
								{stat.label}
							</div>
							<div className="text-xl font-bold tabular-nums mt-0.5">{stat.count}</div>
						</button>
					);
				})}
			</div>

			{/* Clean single-row toolbar */}
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
					<div className="relative flex-1 min-w-[220px] max-w-sm">
						<Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
						<input
							type="search"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Search business, trade, or city..."
							aria-label="Search contractors"
							className="w-full h-9 pl-9 pr-3 bg-white border border-slate-200 rounded-lg text-sm focus:border-[#0a58ca] focus:ring-2 focus:ring-[#0a58ca]/15 outline-none transition-colors"
						/>
					</div>

					<select
						value={categoryFilter}
						onChange={(e) => setCategoryFilter(e.target.value)}
						aria-label="Filter by trade"
						className="h-9 px-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:border-[#0a58ca] outline-none"
					>
						<option value="">All trades</option>
						{categories.map((cat) => (
							<option key={cat.id} value={cat.id}>
								{cat.name}
							</option>
						))}
					</select>

					{hasFilters && (
						<button
							type="button"
							onClick={() => {
								setSearch('');
								setCategoryFilter('');
								setStatusFilter('all');
							}}
							className="text-xs font-semibold text-slate-500 hover:text-slate-900 px-2 py-1"
						>
							Reset
						</button>
					)}
				</div>

				<AdminButton
					type="button"
					size="sm"
					onClick={() => {
						setEditingId(null);
						setModalOpen(true);
					}}
				>
					<Plus size={14} aria-hidden="true" />
					<span>Add contractor</span>
				</AdminButton>
			</div>

			{/* Clean directory table */}
			<div className="bg-white border border-slate-200/80 rounded-xl overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
						<tr>
							<th className="px-4 py-3">Contractor</th>
							<th className="px-4 py-3">Trade</th>
							<th className="px-4 py-3">Contact</th>
							<th className="px-4 py-3">Status</th>
							<th className="px-4 py-3 text-right">Actions</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{filtered.length === 0 ? (
							<tr>
								<td colSpan={5} className="p-12 text-center text-slate-500 text-sm">
									No contractors found. Try clearing filters or add a new listing.
								</td>
							</tr>
						) : (
							filtered.map((c) => {
								const thumbUrl = getMediaUrl(c.logo) || getMediaUrl(c.cover_image);
								const profileHref = `/contractors/${c.slug || c.id}`;
								return (
									<tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
										<td className="px-4 py-3.5">
											<div className="flex items-center gap-3">
												{thumbUrl ? (
													<img
														src={thumbUrl}
														alt=""
														className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
													/>
												) : (
													<div
														className="w-10 h-10 rounded-lg bg-[#0b2140] text-[#f5b82e] font-bold text-sm flex items-center justify-center shrink-0"
														aria-hidden="true"
													>
														{c.name?.charAt(0)?.toUpperCase() || 'C'}
													</div>
												)}
												<div className="min-w-0">
													<div className="flex items-center gap-1.5 font-semibold text-slate-900">
														<span className="truncate">{c.name}</span>
														{c.verified && (
															<CheckCircle2
																size={14}
																className="text-emerald-600 shrink-0"
																aria-label="Verified"
															/>
														)}
													</div>
													<div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
														<MapPin size={11} className="shrink-0 text-slate-400" aria-hidden="true" />
														<span className="truncate">{c.location || '—'}</span>
													</div>
												</div>
											</div>
										</td>

										<td className="px-4 py-3.5">
											<span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
												{c.expand?.category?.name || 'Uncategorized'}
											</span>
										</td>

										<td className="px-4 py-3.5">
											<div className="text-xs font-medium text-slate-800 tabular-nums">{c.phone || '—'}</div>
											<div className="text-xs text-slate-400 truncate max-w-[190px] mt-0.5">{c.email || '—'}</div>
										</td>

										<td className="px-4 py-3.5">
											<div className="flex items-center gap-1.5">
												<button
													type="button"
													onClick={() => void toggleFlag(c, 'published')}
													title="Click to toggle Live / Draft"
													className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${
														c.published
															? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
															: 'bg-slate-100 text-slate-600 hover:bg-slate-200'
													}`}
												>
													<span
														className={`w-1.5 h-1.5 rounded-full ${c.published ? 'bg-emerald-500' : 'bg-slate-400'}`}
														aria-hidden="true"
													/>
													<span>{c.published ? 'Live' : 'Draft'}</span>
												</button>

												<button
													type="button"
													onClick={() => void toggleFlag(c, 'verified')}
													title={c.verified ? 'Remove verified badge' : 'Mark as verified'}
													aria-label={c.verified ? 'Remove verified badge' : 'Mark as verified'}
													className={`p-1.5 rounded-md border transition-colors ${
														c.verified
															? 'bg-blue-50 border-blue-200 text-[#0a58ca]'
															: 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
													}`}
												>
													<ShieldCheck size={14} aria-hidden="true" />
												</button>

												<button
													type="button"
													onClick={() => void toggleFlag(c, 'featured')}
													title={c.featured ? 'Remove featured status' : 'Mark as featured'}
													aria-label={c.featured ? 'Remove featured status' : 'Mark as featured'}
													className={`p-1.5 rounded-md border transition-colors ${
														c.featured
															? 'bg-amber-50 border-amber-200 text-amber-600'
															: 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
													}`}
												>
													<Star size={14} aria-hidden="true" />
												</button>
											</div>
										</td>

										<td className="px-4 py-3.5 text-right whitespace-nowrap">
											<div className="inline-flex items-center gap-1">
												{c.published && (
													<Link
														href={profileHref}
														target="_blank"
														title="View live profile"
														aria-label={`View ${c.name} live profile`}
														className="p-1.5 rounded-md text-slate-400 hover:text-[#0a58ca] hover:bg-slate-100 transition-colors"
													>
														<ExternalLink size={15} aria-hidden="true" />
													</Link>
												)}
												<button
													type="button"
													onClick={() => {
														setEditingId(c.id);
														setModalOpen(true);
													}}
													title="Edit contractor"
													aria-label={`Edit ${c.name}`}
													className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
												>
													<Edit3 size={15} aria-hidden="true" />
												</button>
												<button
													type="button"
													onClick={() => setDeleteTarget(c)}
													title="Delete contractor"
													aria-label={`Delete ${c.name}`}
													className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
												>
													<Trash2 size={15} aria-hidden="true" />
												</button>
											</div>
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>

			{modalOpen && (
				<ContractorFormModal
					key={editing?.id || 'new'}
					editing={editing}
					categories={categories}
					onClose={() => {
						setModalOpen(false);
						setEditingId(null);
					}}
					onSave={handleSave}
				/>
			)}

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title="Delete contractor"
				description={`Permanently remove "${deleteTarget?.name || ''}" from the directory? This action cannot be undone.`}
				confirmLabel="Delete contractor"
				busy={deleting}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={() => void confirmDelete()}
			/>
		</div>
	);
}

function CategoryFormModal({
	editing,
	onClose,
	onSave,
}: {
	editing: DbRecord | null;
	onClose: () => void;
	onSave: (payload: Record<string, unknown>, editingId?: string) => Promise<void>;
}) {
	const [name, setName] = useState(String(editing?.name || ''));
	const [sortOrder, setSortOrder] = useState(String(editing?.sort_order ?? 10));
	const [description, setDescription] = useState(String(editing?.description || ''));
	const [selectedIcon, setSelectedIcon] = useState(String(editing?.icon || 'Layers'));
	const [visible, setVisible] = useState(editing ? editing.visible !== false : true);
	const [busy, setBusy] = useState(false);
	const [formError, setFormError] = useState('');

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setFormError('');

		if (!name.trim()) {
			setFormError('Category name is required.');
			return;
		}

		const parsedOrder = Number(sortOrder);
		setBusy(true);
		try {
			await onSave(
				{
					name: name.trim(),
					sort_order: Number.isFinite(parsedOrder) ? parsedOrder : 10,
					description: description.trim(),
					icon: selectedIcon,
					visible,
				},
				editing?.id,
			);
			onClose();
		} catch (err) {
			setFormError(err instanceof Error ? err.message : 'Unable to save category.');
		} finally {
			setBusy(false);
		}
	}

	return (
		<Modal title={editing ? `Edit ${editing.name}` : 'Add service category'} onClose={onClose}>
			<form className="space-y-5" onSubmit={handleSubmit} noValidate>
				<FormErrorBanner message={formError} />

				<FormSection title="Category details">
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Field label="Category name" htmlFor="cat-name" required>
							<AdminInput
								id="cat-name"
								value={name}
								onChange={(e) => setName(e.target.value)}
								placeholder="Interior Design"
								required
							/>
						</Field>
						<Field label="Sort order" htmlFor="cat-order" hint="Lower numbers appear first">
							<AdminInput
								id="cat-order"
								type="number"
								value={sortOrder}
								onChange={(e) => setSortOrder(e.target.value)}
							/>
						</Field>
					</div>
					<Field label="Description" htmlFor="cat-desc">
						<AdminTextarea
							id="cat-desc"
							rows={3}
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Short overview of services covered under this category"
						/>
					</Field>
				</FormSection>

				<FormSection title="Icon and visibility">
					<div>
						<div className="text-[13px] font-medium text-slate-700 mb-2">Icon</div>
						<div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
							{Object.entries(CATEGORY_ICON_MAP).map(([iconKey, IconComp]) => {
								const active = selectedIcon === iconKey;
								return (
									<button
										key={iconKey}
										type="button"
										aria-pressed={active}
										onClick={() => setSelectedIcon(iconKey)}
										className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-lg border text-[11px] font-medium transition-colors ${
											active
												? 'bg-[#ebf3ff] border-[#0a58ca] text-[#0a58ca]'
												: 'bg-white border-slate-200/90 text-slate-600 hover:border-slate-300'
										}`}
									>
										<IconComp size={18} aria-hidden="true" />
										<span className="truncate w-full text-center">{iconKey}</span>
									</button>
								);
							})}
						</div>
					</div>

					<label className="flex items-start gap-2.5 bg-white border border-slate-200/90 rounded-lg p-3 cursor-pointer hover:border-slate-300 transition-colors">
						<input
							type="checkbox"
							checked={visible}
							onChange={(e) => setVisible(e.target.checked)}
							className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0a58ca]"
						/>
						<div>
							<div className="text-xs font-semibold text-slate-900">Visible on public website</div>
							<div className="text-[11px] text-slate-500">
								Included in homepage categories, services page, and search filters
							</div>
						</div>
					</label>
				</FormSection>

				<div className="flex justify-end gap-2 pt-3 border-t border-slate-200/80">
					<AdminButton type="button" variant="secondary" onClick={onClose} disabled={busy}>
						Cancel
					</AdminButton>
					<AdminButton type="submit" variant="primary" loading={busy}>
						{editing ? 'Save category' : 'Create category'}
					</AdminButton>
				</div>
			</form>
		</Modal>
	);
}

export function CategoriesManager({
	records,
	notify,
}: {
	records: ReturnType<typeof usePocketbaseRecords>;
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const [search, setSearch] = useState('');
	const [visFilter, setVisFilter] = useState<'all' | 'visible' | 'hidden'>('all');
	const [editingId, setEditingId] = useState<string | null>(null);
	const [modalOpen, setModalOpen] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<DbRecord | null>(null);
	const [deleting, setDeleting] = useState(false);

	const editing = editingId ? records.records.find((c) => c.id === editingId) || null : null;

	const counts = {
		all: records.records.length,
		visible: records.records.filter((c) => c.visible !== false).length,
		hidden: records.records.filter((c) => c.visible === false).length,
	};

	const filtered = records.records.filter((c) => {
		if (visFilter === 'visible' && c.visible === false) return false;
		if (visFilter === 'hidden' && c.visible !== false) return false;
		const q = search.trim().toLowerCase();
		if (!q) return true;
		return (
			String(c.name || '').toLowerCase().includes(q) ||
			String(c.description || '').toLowerCase().includes(q)
		);
	});

	async function handleSave(payload: Record<string, unknown>, id?: string) {
		if (id) {
			await records.update(id, payload);
			notify('success', 'Category updated.');
		} else {
			await records.create(payload);
			notify('success', 'Category created.');
		}
	}

	async function toggleVisibility(cat: DbRecord) {
		try {
			await records.update(cat.id, { visible: cat.visible === false });
			notify('success', `${cat.name} is now ${cat.visible === false ? 'visible' : 'hidden'}.`);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to update visibility.');
		}
	}

	async function confirmDelete() {
		if (!deleteTarget) return;
		setDeleting(true);
		try {
			await records.remove(deleteTarget.id);
			notify('success', `Deleted ${deleteTarget.name}.`);
			setDeleteTarget(null);
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to delete category.');
		} finally {
			setDeleting(false);
		}
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="relative flex-1 min-w-[220px] max-w-sm">
					<Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
					<input
						type="search"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search categories..."
						aria-label="Search categories"
						className="w-full h-9 pl-9 pr-3 bg-white border border-slate-200 rounded-lg text-sm focus:border-[#0a58ca] focus:ring-2 focus:ring-[#0a58ca]/15 outline-none transition-colors"
					/>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<div
						className="inline-flex items-center gap-1 bg-white border border-slate-200/80 rounded-lg p-1"
						role="group"
						aria-label="Filter by visibility"
					>
						{[
							{ key: 'all' as const, label: 'All', count: counts.all },
							{ key: 'visible' as const, label: 'Visible', count: counts.visible },
							{ key: 'hidden' as const, label: 'Hidden', count: counts.hidden },
						].map((tab) => {
							const active = visFilter === tab.key;
							return (
								<button
									key={tab.key}
									type="button"
									onClick={() => setVisFilter(tab.key)}
									className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
										active
											? 'bg-[#ebf3ff] text-[#0a58ca]'
											: 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
									}`}
								>
									<span>{tab.label}</span>
									<span className="tabular-nums text-[11px] opacity-80">{tab.count}</span>
								</button>
							);
						})}
					</div>

					<AdminButton
						type="button"
						size="sm"
						onClick={() => {
							setEditingId(null);
							setModalOpen(true);
						}}
					>
						<Plus size={14} aria-hidden="true" />
						<span>Add category</span>
					</AdminButton>
				</div>
			</div>

			<div className="bg-white border border-slate-200/80 rounded-xl overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
						<tr>
							<th className="p-3.5">Category</th>
							<th className="p-3.5">Description</th>
							<th className="p-3.5">Order</th>
							<th className="p-3.5">Visibility</th>
							<th className="p-3.5 text-right">Actions</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{filtered.length === 0 ? (
							<tr>
								<td colSpan={5} className="p-10 text-center text-slate-500">
									No categories match your current filter.
								</td>
							</tr>
						) : (
							filtered.map((cat) => {
								const Icon = getCategoryIcon(cat.icon);
								const isVisible = cat.visible !== false;
								return (
									<tr key={cat.id} className="hover:bg-slate-50/70 transition-colors">
										<td className="p-3.5">
											<div className="flex items-center gap-3">
												<span
													className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#ebf3ff] text-[#0a58ca] shrink-0"
													aria-hidden="true"
												>
													<Icon size={17} />
												</span>
												<div>
													<div className="font-semibold text-slate-900">{cat.name}</div>
													<div className="text-[11px] text-slate-400">{cat.icon || 'Layers'}</div>
												</div>
											</div>
										</td>
										<td className="p-3.5 text-slate-600 max-w-md truncate">{cat.description || '—'}</td>
										<td className="p-3.5 text-slate-600 tabular-nums">{cat.sort_order ?? 10}</td>
										<td className="p-3.5">
											<button
												type="button"
												onClick={() => void toggleVisibility(cat)}
												className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border transition-colors ${
													isVisible
														? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
														: 'bg-slate-100 text-slate-600 border-slate-200'
												}`}
											>
												{isVisible ? 'Visible' : 'Hidden'}
											</button>
										</td>
										<td className="p-3.5 text-right whitespace-nowrap">
											<button
												type="button"
												onClick={() => {
													setEditingId(cat.id);
													setModalOpen(true);
												}}
												className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 px-2.5 py-1.5 border border-slate-200 rounded-md mr-1.5 hover:bg-slate-50 transition-colors"
											>
												<Edit3 size={13} aria-hidden="true" /> Edit
											</button>
											<button
												type="button"
												onClick={() => setDeleteTarget(cat)}
												className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 px-2.5 py-1.5 border border-rose-200 rounded-md hover:bg-rose-50 transition-colors"
											>
												<Trash2 size={13} aria-hidden="true" /> Delete
											</button>
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>

			{modalOpen && (
				<CategoryFormModal
					key={editing?.id || 'new'}
					editing={editing}
					onClose={() => {
						setModalOpen(false);
						setEditingId(null);
					}}
					onSave={handleSave}
				/>
			)}

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title="Delete category"
				description={`Remove "${deleteTarget?.name || ''}"? Contractors in this category will remain in the directory as uncategorized.`}
				confirmLabel="Delete category"
				busy={deleting}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={() => void confirmDelete()}
			/>
		</div>
	);
}
