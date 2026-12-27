'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { DbRecord, usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import {
	DEFAULT_HOMEPAGE_CONFIG,
	HOMEPAGE_CONFIG_CONTENT_KEY,
	parseHomepageConfig,
	type HomepageConfig,
} from '@/lib/homepage-config';
import { AdminButton, AdminInput, AdminTextarea, Field } from './shared';

export function HomepageControlManager({
	contentRecords,
	contractors,
	notify,
}: {
	contentRecords: ReturnType<typeof usePocketbaseRecords>;
	contractors: DbRecord[];
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const existingRecord = useMemo(
		() => contentRecords.records.find((r) => r.key === HOMEPAGE_CONFIG_CONTENT_KEY) || null,
		[contentRecords.records],
	);

	const [config, setConfig] = useState<HomepageConfig>(() =>
		parseHomepageConfig(existingRecord?.body ? String(existingRecord.body) : null),
	);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		if (existingRecord?.body) {
			setConfig(parseHomepageConfig(String(existingRecord.body)));
		}
	}, [existingRecord?.body]);

	const publishedContractors = useMemo(
		() => contractors.filter((c) => c.published !== false),
		[contractors],
	);

	function toggleContractor(id: string) {
		setConfig((prev) => {
			const exists = prev.featuredContractorIds.includes(id);
			return {
				...prev,
				featuredContractorIds: exists
					? prev.featuredContractorIds.filter((x) => x !== id)
					: [...prev.featuredContractorIds, id],
			};
		});
	}

	function updateStat(idx: number, patch: Partial<HomepageConfig['trustStats'][number]>) {
		setConfig((prev) => ({
			...prev,
			trustStats: prev.trustStats.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
		}));
	}

	function addReview() {
		setConfig((prev) => ({
			...prev,
			reviews: [
				...prev.reviews,
				{
					id: `rev-${Date.now()}`,
					quote: 'Great experience finding a reliable specialist for our project.',
					name: 'New Customer',
					role: 'Homeowner · City',
					tag: 'Interior Work',
				},
			],
		}));
	}

	function updateReview(id: string, patch: Partial<HomepageConfig['reviews'][number]>) {
		setConfig((prev) => ({
			...prev,
			reviews: prev.reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)),
		}));
	}

	function removeReview(id: string) {
		if (config.reviews.length <= 1) {
			notify('error', 'Keep at least one review on the homepage.');
			return;
		}
		setConfig((prev) => ({
			...prev,
			reviews: prev.reviews.filter((r) => r.id !== id),
		}));
	}

	async function handleSave() {
		setSaving(true);
		try {
			const payload = {
				key: HOMEPAGE_CONFIG_CONTENT_KEY,
				title: 'Homepage Control',
				body: JSON.stringify(config),
			};
			if (existingRecord) {
				await contentRecords.update(existingRecord.id, payload);
			} else {
				await contentRecords.create(payload);
			}
			notify('success', 'Homepage settings saved and live.');
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to save homepage settings.');
		} finally {
			setSaving(false);
		}
	}

	return (
		<div className="space-y-5">
			{/* Top Action Header */}
			<div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E4E4E7] rounded-lg p-4">
				<div>
					<h3 className="font-display text-base font-semibold text-[#18181B]">
						Homepage Control
					</h3>
					<p className="text-xs text-[#71717A] mt-0.5">
						Control which contractors appear, how many portfolio works are shown, and edit customer counts &amp; reviews.
					</p>
				</div>
				<div className="flex items-center gap-2">
					<AdminButton
						type="button"
						variant="secondary"
						size="sm"
						onClick={() => {
							setConfig(DEFAULT_HOMEPAGE_CONFIG);
							notify('success', 'Reset to defaults. Click Save changes to publish.');
						}}
					>
						<RotateCcw size={14} aria-hidden="true" />
						<span>Reset defaults</span>
					</AdminButton>
					<AdminButton type="button" size="sm" loading={saving} onClick={() => void handleSave()}>
						<Save size={14} aria-hidden="true" />
						<span>Save changes</span>
					</AdminButton>
				</div>
			</div>

			{/* 1. Contractors & Portfolio Counts */}
			<div className="bg-white border border-[#E4E4E7] rounded-lg p-5 space-y-4">
				<h4 className="text-sm font-semibold text-[#18181B]">Contractors &amp; Portfolio Display</h4>
				<div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
					<Field label="Contractors to show" htmlFor="hc-max-pros">
						<AdminInput
							id="hc-max-pros"
							type="number"
							min={1}
							max={12}
							value={config.maxContractors}
							onChange={(e) =>
								setConfig((prev) => ({
									...prev,
									maxContractors: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
								}))
							}
						/>
					</Field>
					<Field label="Total portfolio photos" htmlFor="hc-max-photos">
						<AdminInput
							id="hc-max-photos"
							type="number"
							min={0}
							max={24}
							value={config.maxWorkPhotos}
							onChange={(e) =>
								setConfig((prev) => ({
									...prev,
									maxWorkPhotos: Math.max(0, Math.min(24, Number(e.target.value) || 0)),
								}))
							}
						/>
					</Field>
					<Field label="Max photos per contractor" htmlFor="hc-per-pro">
						<AdminInput
							id="hc-per-pro"
							type="number"
							min={1}
							max={8}
							value={config.maxPhotosPerContractor}
							onChange={(e) =>
								setConfig((prev) => ({
									...prev,
									maxPhotosPerContractor: Math.max(1, Math.min(8, Number(e.target.value) || 1)),
								}))
							}
						/>
					</Field>
					<div className="flex items-end pb-1">
						<label className="flex items-center gap-2.5 px-3 py-2 rounded-md border border-[#E4E4E7] bg-[#F7F5F3] cursor-pointer w-full h-10">
							<input
								type="checkbox"
								checked={config.showPortfolioGallery}
								onChange={(e) =>
									setConfig((prev) => ({ ...prev, showPortfolioGallery: e.target.checked }))
								}
								className="w-4 h-4 rounded border-[#D4D4D8] accent-[#456818]"
							/>
							<span className="text-xs font-medium text-[#18181B]">Show portfolio section</span>
						</label>
					</div>
				</div>

				{/* Select specific contractors */}
				<div className="pt-2 border-t border-[#E4E4E7]">
					<div className="flex items-center justify-between mb-2.5">
						<div>
							<div className="text-xs font-medium text-[#18181B]">
								Select specific contractors ({config.featuredContractorIds.length} selected)
							</div>
							<div className="text-[11px] text-[#71717A]">
								Leave empty to automatically show featured &amp; verified specialists.
							</div>
						</div>
						{config.featuredContractorIds.length > 0 && (
							<button
								type="button"
								onClick={() => setConfig((prev) => ({ ...prev, featuredContractorIds: [] }))}
								className="text-xs font-medium text-[#52525B] hover:text-[#18181B] underline"
							>
								Clear selection
							</button>
						)}
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
						{publishedContractors.map((c) => {
							const selected = config.featuredContractorIds.includes(c.id);
							const photoCount = Array.isArray(c.portfolio) ? c.portfolio.length : 0;
							return (
								<button
									key={c.id}
									type="button"
									onClick={() => toggleContractor(c.id)}
									className={`flex items-center justify-between gap-2 p-2.5 rounded-md border text-left transition-colors ${
										selected
											? 'bg-[#E7F2D8] border-[#456818] text-[#18181B]'
											: 'bg-[#F7F5F3] border-[#E4E4E7] text-[#18181B] hover:border-[#A1A1AA]'
									}`}
								>
									<div className="min-w-0">
										<div className="text-xs font-semibold truncate">{c.name}</div>
										<div className="text-[11px] text-[#52525B] truncate">
											{c.expand?.category?.name || 'Local'} · {c.location || 'India'} · {photoCount} photos
										</div>
									</div>
									<span
										className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
											selected ? 'bg-[#456818] text-white' : 'border border-[#D4D4D8] bg-white'
										}`}
									>
										{selected && <Check size={12} />}
									</span>
								</button>
							);
						})}
					</div>
				</div>
			</div>

			{/* 2. Happy Customer & Contractors Served Counts */}
			<div className="bg-white border border-[#E4E4E7] rounded-lg p-5 space-y-4">
				<h4 className="text-sm font-semibold text-[#18181B]">
					Happy Customers &amp; Contractors Served Counters
				</h4>
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
					{config.trustStats.map((stat, idx) => (
						<div key={idx} className="p-3 rounded-lg bg-[#F7F5F3] border border-[#E4E4E7] space-y-2.5">
							<div className="flex gap-2">
								<div className="flex-1">
									<label className="block text-[11px] font-medium text-[#52525B] mb-1">Number</label>
									<AdminInput
										type="number"
										min={0}
										value={stat.target}
										onChange={(e) => updateStat(idx, { target: Math.max(0, Number(e.target.value) || 0) })}
										className="bg-white font-mono h-9"
									/>
								</div>
								<div className="w-16">
									<label className="block text-[11px] font-medium text-[#52525B] mb-1">Suffix</label>
									<AdminInput
										value={stat.suffix}
										onChange={(e) => updateStat(idx, { suffix: e.target.value })}
										placeholder="+"
										className="bg-white font-mono h-9"
									/>
								</div>
							</div>
							<div>
								<label className="block text-[11px] font-medium text-[#52525B] mb-1">Label</label>
								<AdminInput
									value={stat.label}
									onChange={(e) => updateStat(idx, { label: e.target.value })}
									className="bg-white h-9 text-xs"
								/>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* 3. Customer & Contractor Reviews */}
			<div className="bg-white border border-[#E4E4E7] rounded-lg p-5 space-y-4">
				<div className="flex items-center justify-between">
					<div>
						<h4 className="text-sm font-semibold text-[#18181B]">
							Reviews &amp; Testimonials ({config.reviews.length})
						</h4>
						<p className="text-xs text-[#71717A] mt-0.5">
							Shown in the interactive quote spotlight on the homepage.
						</p>
					</div>
					<AdminButton type="button" variant="secondary" size="sm" onClick={addReview}>
						<Plus size={14} aria-hidden="true" />
						<span>Add review</span>
					</AdminButton>
				</div>

				<div className="space-y-3">
					{config.reviews.map((rev, idx) => (
						<div key={rev.id} className="p-4 rounded-lg bg-[#F7F5F3] border border-[#E4E4E7] space-y-3">
							<div className="flex items-center justify-between gap-2">
								<span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E7F2D8] text-[#263D09]">
									Review {String(idx + 1).padStart(2, '0')}
								</span>
								<button
									type="button"
									onClick={() => removeReview(rev.id)}
									className="p-1.5 rounded-md border border-[#FFDAD6] bg-white text-[#93000A] hover:bg-[#FFDAD6]"
									aria-label={`Delete review ${idx + 1}`}
								>
									<Trash2 size={13} />
								</button>
							</div>
							<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
								<div>
									<label className="block text-[11px] font-medium text-[#52525B] mb-1">Name</label>
									<AdminInput
										value={rev.name}
										onChange={(e) => updateReview(rev.id, { name: e.target.value })}
										className="bg-white h-9"
									/>
								</div>
								<div>
									<label className="block text-[11px] font-medium text-[#52525B] mb-1">Role &amp; city</label>
									<AdminInput
										value={rev.role}
										onChange={(e) => updateReview(rev.id, { role: e.target.value })}
										placeholder="Homeowner · Delhi"
										className="bg-white h-9"
									/>
								</div>
								<div>
									<label className="block text-[11px] font-medium text-[#52525B] mb-1">Tag / trade</label>
									<AdminInput
										value={rev.tag}
										onChange={(e) => updateReview(rev.id, { tag: e.target.value })}
										placeholder="Interior Work"
										className="bg-white h-9"
									/>
								</div>
							</div>
							<div>
								<label className="block text-[11px] font-medium text-[#52525B] mb-1">Quote</label>
								<AdminTextarea
									rows={2}
									value={rev.quote}
									onChange={(e) => updateReview(rev.id, { quote: e.target.value })}
									className="bg-white"
								/>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
