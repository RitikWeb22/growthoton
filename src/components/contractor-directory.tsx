'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
	ArrowUpRight,
	Building2,
	Hash,
	MapPin,
	MessageCircle,
	Phone,
	Search,
	ShieldCheck,
	SlidersHorizontal,
	X,
} from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { FlatIcon } from '@/components/flat-icons';
import { getCategoryMeta, getMediaUrl, getTelUrl, getWhatsAppUrl } from '@/lib/marketplace-meta';

const PAGE_SIZE = 8;

export function ContractorDirectory() {
	const params = useSearchParams();
	const initialCategory = params.get('category') || '';
	const initialLocation = params.get('location') || '';
	const initialPincode = params.get('pincode') || '';
	const initialQuery = params.get('q') || '';

	const [searchText, setSearchText] = useState(initialQuery);
	const [category, setCategory] = useState(initialCategory);
	const [location, setLocation] = useState(initialLocation);
	const [pincode, setPincode] = useState(initialPincode);
	const [verifiedOnly, setVerifiedOnly] = useState(false);
	const [sort, setSort] = useState('-featured,name');
	const [page, setPage] = useState(1);
	const [showAllCats, setShowAllCats] = useState(false);

	const cats = usePocketbaseRecords('categories', { sort: 'sort_order,name', perPage: 30 });
	const allContractors = usePocketbaseRecords('contractors', { perPage: 200 });

	const list = usePocketbaseRecords('contractors', {
		category,
		location,
		q: searchText,
		sort,
		perPage: 100,
	});

	const visibleCats = useMemo(
		() =>
			cats.records
				.filter((c) => c.visible !== false)
				.sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0)),
		[cats.records],
	);

	const countByCat = useMemo(() => {
		const map = new Map<string, number>();
		for (const c of allContractors.records) {
			const catId = typeof c.category === 'string' ? c.category : c.expand?.category?.id;
			if (catId) map.set(catId, (map.get(catId) || 0) + 1);
		}
		return map;
	}, [allContractors.records]);

	const popularCities = useMemo(() => {
		const counts = new Map<string, number>();
		for (const c of allContractors.records) {
			const loc = String(c.location || '').trim();
			if (loc) counts.set(loc, (counts.get(loc) || 0) + 1);
		}
		return Array.from(counts.entries())
			.sort((a, b) => b[1] - a[1])
			.slice(0, 6)
			.map(([city, count]) => ({ city, count }));
	}, [allContractors.records]);

	const filteredRecords = useMemo(() => {
		const pin = pincode.trim().toLowerCase();
		return list.records.filter((c) => {
			if (verifiedOnly && c.verified !== true) return false;
			if (pin) {
				const haystack = [c.pincode, c.location, c.service_locations, c.address]
					.map((v) => String(v || '').toLowerCase())
					.join(' ');
				if (!haystack.includes(pin)) return false;
			}
			return true;
		});
	}, [list.records, verifiedOnly, pincode]);

	const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
	const safePage = Math.min(page, totalPages);
	const startIdx = (safePage - 1) * PAGE_SIZE;
	const visibleRecords = filteredRecords.slice(startIdx, startIdx + PAGE_SIZE);

	const displayedCats = showAllCats ? visibleCats : visibleCats.slice(0, 6);
	const activeCatName = visibleCats.find((c) => c.id === category)?.name;
	const hasActiveFilters = Boolean(
		searchText || category || location || pincode || verifiedOnly || sort !== '-featured,name',
	);

	const resetFilters = () => {
		setSearchText('');
		setCategory('');
		setLocation('');
		setPincode('');
		setVerifiedOnly(false);
		setSort('-featured,name');
		setPage(1);
	};

	return (
		<div className="cd">
			{/* Directory Header */}
			<section className="cd-hero" aria-labelledby="cd-hero-title">
				<div className="container">
					<div className="cd-hero-row">
						<div className="cd-hero-copy">
							<h1 id="cd-hero-title" className="cd-display cd-h1">
								Find trusted local specialists.
							</h1>
							<p className="cd-lead">
								Compare verified builders, interior studios, and trade practices. Call, WhatsApp, or
								request a quote directly from any profile.
							</p>
						</div>

						<form
							className="cd-search"
							role="search"
							onSubmit={(e) => {
								e.preventDefault();
								setPage(1);
							}}
						>
							<label className="cd-search-field">
								<Search size={16} aria-hidden="true" />
								<span className="sr-only">Search specialists or trades</span>
								<input
									type="search"
									value={searchText}
									onChange={(e) => {
										setSearchText(e.target.value);
										setPage(1);
									}}
									placeholder="Search specialist or trade..."
								/>
								{searchText ? (
									<button
										type="button"
										className="cd-clear-x"
										aria-label="Clear search"
										onClick={() => {
											setSearchText('');
											setPage(1);
										}}
									>
										<X size={14} aria-hidden="true" />
									</button>
								) : null}
							</label>
							<span className="cd-search-divider" aria-hidden="true" />
							<label className="cd-search-field cd-search-loc">
								<MapPin size={16} aria-hidden="true" />
								<span className="sr-only">Filter by city</span>
								<input
									type="text"
									value={location}
									onChange={(e) => {
										setLocation(e.target.value);
										setPage(1);
									}}
									placeholder="City or area"
								/>
							</label>
							<button type="submit" className="cd-btn cd-btn-primary cd-search-btn">
								Search
							</button>
						</form>
					</div>
				</div>
			</section>

			{/* Main Directory Shell */}
			<section className="cd-shell">
				<div className="container cd-layout">
					{/* Sidebar Filters */}
					<aside className="cd-sidebar" aria-label="Filter specialists">
						<div className="cd-panel">
							<div className="cd-panel-head">
								<span className="cd-panel-title">
									<SlidersHorizontal size={15} aria-hidden="true" />
									<span>Filters</span>
								</span>
								{hasActiveFilters ? (
									<button type="button" className="cd-reset-link" onClick={resetFilters}>
										Reset
									</button>
								) : null}
							</div>

							<label className={`cd-verified-toggle${verifiedOnly ? ' is-on' : ''}`}>
								<input
									type="checkbox"
									checked={verifiedOnly}
									onChange={(e) => {
										setVerifiedOnly(e.target.checked);
										setPage(1);
									}}
								/>
								<span className="cd-verified-copy">
									<ShieldCheck size={15} aria-hidden="true" />
									<span>Verified specialists only</span>
								</span>
								<span className="cd-switch" aria-hidden="true" />
							</label>

							<div className="cd-filter-group">
								<label htmlFor="cd-pincode-input" className="cd-filter-heading">
									Pincode
								</label>
								<div className="cd-pincode-wrap">
									<Hash size={15} aria-hidden="true" />
									<input
										id="cd-pincode-input"
										type="text"
										inputMode="numeric"
										maxLength={6}
										value={pincode}
										onChange={(e) => {
											setPincode(e.target.value.replace(/[^0-9]/g, ''));
											setPage(1);
										}}
										placeholder="e.g. 560001"
									/>
									{pincode ? (
										<button
											type="button"
											className="cd-clear-x"
											aria-label="Clear pincode"
											onClick={() => {
												setPincode('');
												setPage(1);
											}}
										>
											<X size={13} aria-hidden="true" />
										</button>
									) : null}
								</div>
							</div>

							<div className="cd-filter-group">
								<h2>Trade category</h2>
								<div className="cd-cat-list">
									<button
										type="button"
										className={`cd-cat-btn${category === '' ? ' is-active' : ''}`}
										onClick={() => {
											setCategory('');
											setPage(1);
										}}
									>
										<span>All trades</span>
										<span className="cd-cat-count">{allContractors.records.length}</span>
									</button>

									{displayedCats.map((c) => {
										const meta = getCategoryMeta(c.name, c.description, c.icon);
										const active = category === c.id;
										const count = countByCat.get(c.id) || 0;
										return (
											<button
												key={c.id}
												type="button"
												className={`cd-cat-btn${active ? ' is-active' : ''}`}
												onClick={() => {
													setCategory(c.id);
													setPage(1);
												}}
											>
												<span className="cd-cat-label">
													<FlatIcon name={meta.iconName || c.name} size={18} />
													<span>{c.name}</span>
												</span>
												<span className="cd-cat-count">{count}</span>
											</button>
										);
									})}
								</div>

								{visibleCats.length > 6 ? (
									<button
										type="button"
										className="cd-more-cats"
										onClick={() => setShowAllCats((prev) => !prev)}
									>
										{showAllCats ? 'Show fewer trades' : `Show all ${visibleCats.length} trades`}
									</button>
								) : null}
							</div>

							{popularCities.length > 0 ? (
								<div className="cd-filter-group">
									<h2>Popular cities</h2>
									<div className="cd-city-chips">
										{popularCities.map(({ city }) => {
											const active = location.trim().toLowerCase() === city.toLowerCase();
											return (
												<button
													key={city}
													type="button"
													className={`cd-city-chip${active ? ' is-active' : ''}`}
													onClick={() => {
														setLocation(active ? '' : city);
														setPage(1);
													}}
												>
													{city}
												</button>
											);
										})}
									</div>
								</div>
							) : null}
						</div>
					</aside>

					{/* Results Column */}
					<div className="cd-main">
						<div className="cd-toolbar">
							<div className="cd-toolbar-left">
								<p className="cd-count">
									{list.isLoading
										? 'Loading directory...'
										: filteredRecords.length === 0
											? 'No specialists match your filters'
											: `Showing ${startIdx + 1}–${startIdx + visibleRecords.length} of ${filteredRecords.length} ${filteredRecords.length === 1 ? 'specialist' : 'specialists'}`}
								</p>
								{(activeCatName || location || pincode || verifiedOnly) && (
									<div className="cd-active-pills">
										{activeCatName ? (
											<button type="button" onClick={() => setCategory('')}>
												{activeCatName} <X size={12} aria-hidden="true" />
											</button>
										) : null}
										{location ? (
											<button type="button" onClick={() => setLocation('')}>
												{location} <X size={12} aria-hidden="true" />
											</button>
										) : null}
										{pincode ? (
											<button type="button" onClick={() => setPincode('')}>
												Pincode: {pincode} <X size={12} aria-hidden="true" />
											</button>
										) : null}
										{verifiedOnly ? (
											<button type="button" onClick={() => setVerifiedOnly(false)}>
												Verified <X size={12} aria-hidden="true" />
											</button>
										) : null}
									</div>
								)}
							</div>

							<div className="cd-sort-wrap">
								<label htmlFor="cd-sort" className="sr-only">
									Sort specialists
								</label>
								<select
									id="cd-sort"
									className="cd-sort-select"
									value={sort}
									onChange={(e) => {
										setSort(e.target.value);
										setPage(1);
									}}
								>
									<option value="-featured,name">Sort: Recommended</option>
									<option value="name">Sort: Name (A–Z)</option>
									<option value="-created">Sort: Newest added</option>
								</select>
							</div>
						</div>

						{list.error ? (
							<div className="cd-error" role="alert">
								<span>Unable to load specialists right now.</span>
								<button type="button" onClick={() => void list.reload()}>
									Retry
								</button>
							</div>
						) : list.isLoading ? (
							<div className="cd-grid" aria-busy="true" aria-label="Loading specialists">
								{[0, 1, 2, 3].map((n) => (
									<div key={n} className="cd-skeleton">
										<div className="cd-skel-img" />
										<div className="cd-skel-body">
											<div className="cd-skel-line cd-skel-w60" />
											<div className="cd-skel-line cd-skel-w40" />
											<div className="cd-skel-line cd-skel-w90" />
										</div>
									</div>
								))}
							</div>
						) : visibleRecords.length === 0 ? (
							<div className="cd-empty">
								<Search size={24} aria-hidden="true" />
								<h2>No matching specialists found</h2>
								<p>
									Try clearing your filters or submit a project brief and we will connect you with a
									local specialist.
								</p>
								<div className="cd-empty-actions">
									{hasActiveFilters ? (
										<button type="button" className="cd-btn cd-btn-ghost" onClick={resetFilters}>
											Clear filters
										</button>
									) : null}
									<Link href="/quote" className="cd-btn cd-btn-primary">
										Request quote
									</Link>
								</div>
							</div>
						) : (
							<>
								<div className="cd-grid">
									{visibleRecords.map((c) => {
										const coverUrl = getMediaUrl(c.cover_image) || getMediaUrl(c.portfolio?.[0]);
										const logoUrl = getMediaUrl(c.logo);
										const profileHref = `/contractors/${c.slug || c.id}`;
										const categoryName = c.expand?.category?.name;
										const allServices =
											typeof c.services_offered === 'string' && c.services_offered.trim()
												? c.services_offered
														.split(',')
														.map((s: string) => s.trim())
														.filter(Boolean)
												: categoryName
													? [categoryName]
													: [];
										const serviceTags = allServices.slice(0, 2);
										const extraServicesCount = Math.max(0, allServices.length - 2);
										const telHref = c.phone ? getTelUrl(c.phone) : '';
										const waHref =
											c.whatsapp || c.phone
												? getWhatsAppUrl(
														c.whatsapp || c.phone,
														`Hi ${c.name}, I found your profile on Growthoton and would like to discuss a project.`,
													)
												: '';

										return (
											<article key={c.id} className="cd-card">
												<Link href={profileHref} className="cd-card-media">
													{coverUrl ? (
														<img src={coverUrl} alt={`${c.name} project`} loading="lazy" />
													) : (
														<div className="cd-card-placeholder">
															<Building2 size={28} aria-hidden="true" />
														</div>
													)}
													{c.featured === true ? (
														<span className="cd-badge-featured">Featured</span>
													) : null}
												</Link>

												<div className="cd-card-body">
													<div className="cd-card-top-row">
														{logoUrl ? (
															<img src={logoUrl} alt={`${c.name} logo`} className="cd-logo" />
														) : (
															<div className="cd-logo-fallback" aria-hidden="true">
																{c.name?.charAt(0)?.toUpperCase() || 'S'}
															</div>
														)}
														{categoryName ? <span className="cd-cat-eyebrow">{categoryName}</span> : null}
													</div>

													<div className="cd-card-titles">
														<h2 className="cd-display cd-card-title">
															<Link href={profileHref}>{c.name}</Link>
															{c.verified === true ? (
																<span
																	className="cd-verified-inline"
																	title="Verified specialist"
																	aria-label="Verified"
																>
																	<ShieldCheck size={15} aria-hidden="true" />
																</span>
															) : null}
														</h2>
														<p className="cd-card-loc">
															<MapPin size={13} aria-hidden="true" />
															<span>
																{c.location}
																{c.pincode ? ` · ${c.pincode}` : ''}
																{c.service_locations
																	? ` · ${String(c.service_locations).split(',').slice(0, 2).join(',')}`
																	: ''}
															</span>
														</p>
													</div>

													<p className="cd-card-desc">
														{c.description ||
															'Explore practice profile, services offered, and completed project gallery.'}
													</p>

													{serviceTags.length > 0 ? (
														<div className="cd-tags">
															{serviceTags.map((tag) => (
																<span key={tag}>{tag}</span>
															))}
															{extraServicesCount > 0 ? (
																<span className="cd-tag-more">+{extraServicesCount}</span>
															) : null}
														</div>
													) : null}

													<div className="cd-card-foot">
														<Link
															href={`${profileHref}#inquiry`}
															className="cd-btn cd-btn-primary cd-btn-sm cd-btn-grow"
														>
															Request quote
														</Link>
														<Link href={profileHref} className="cd-btn cd-btn-ghost cd-btn-sm">
															<span>Profile</span>
															<ArrowUpRight size={14} aria-hidden="true" />
														</Link>

														{(telHref || waHref) && (
															<div className="cd-quick-contact">
																{telHref ? (
																	<a
																		href={telHref}
																		className="cd-icon-btn"
																		aria-label={`Call ${c.name}`}
																		title={`Call ${c.phone}`}
																	>
																		<Phone size={15} aria-hidden="true" />
																	</a>
																) : null}
																{waHref ? (
																	<a
																		href={waHref}
																		target="_blank"
																		rel="noopener noreferrer"
																		className="cd-icon-btn cd-icon-wa"
																		aria-label={`WhatsApp ${c.name}`}
																		title="Chat on WhatsApp"
																	>
																		<MessageCircle size={15} aria-hidden="true" />
																	</a>
																) : null}
															</div>
														)}
													</div>
												</div>
											</article>
										);
									})}
								</div>

								{totalPages > 1 ? (
									<nav className="cd-pagination" aria-label="Directory pagination">
										<button
											type="button"
											className="cd-page-btn"
											disabled={safePage <= 1}
											onClick={() => setPage((p) => Math.max(1, p - 1))}
											aria-label="Previous page"
										>
											&lsaquo;
										</button>
										{Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
											<button
												key={pNum}
												type="button"
												className={`cd-page-btn${pNum === safePage ? ' is-active' : ''}`}
												onClick={() => setPage(pNum)}
											>
												{pNum}
											</button>
										))}
										<button
											type="button"
											className="cd-page-btn"
											disabled={safePage >= totalPages}
											onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
											aria-label="Next page"
										>
											&rsaquo;
										</button>
									</nav>
								) : null}
							</>
						)}

						{/* Bottom Pro CTA Banner */}
						<div className="cd-pro-banner">
							<div className="cd-pro-banner-copy">
								<span className="cd-pro-banner-tag">For trade practices</span>
								<h3 className="cd-display">Are you a specialist? Get listed on Growthoton.</h3>
								<p>
									Showcase your completed work, receive direct client inquiries, and scale with Meta
									&amp; Google Ads.
								</p>
							</div>
							<div className="cd-pro-banner-actions">
								<Link href="/register" className="cd-btn cd-btn-primary">
									List your practice
								</Link>
								<Link href="/marketing" className="cd-btn cd-btn-ghost">
									Marketing services
								</Link>
							</div>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
