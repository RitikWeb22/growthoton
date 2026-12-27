'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import {
	DEFAULT_REQUIREMENT_FORMS,
	REQUIREMENT_FORMS_CONTENT_KEY,
	parseRequirementFormsConfig,
	type RequirementCategoryConfig,
	type RequirementFormsConfig,
	type RequirementQuestion,
} from '@/lib/requirement-forms';
import { slugify } from '@/lib/marketplace-meta';
import { AdminButton, AdminInput } from './shared';

export function RequirementFormsManager({
	contentRecords,
	notify,
}: {
	contentRecords: ReturnType<typeof usePocketbaseRecords>;
	notify: (t: 'success' | 'error', m: string) => void;
}) {
	const existingRecord = useMemo(
		() => contentRecords.records.find((r) => r.key === REQUIREMENT_FORMS_CONTENT_KEY) || null,
		[contentRecords.records],
	);

	const [config, setConfig] = useState<RequirementFormsConfig>(() =>
		parseRequirementFormsConfig(existingRecord?.body ? String(existingRecord.body) : null),
	);
	const [selectedCatId, setSelectedCatId] = useState<string>(
		() => config.categories[0]?.id || '',
	);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		if (existingRecord?.body) {
			const parsed = parseRequirementFormsConfig(String(existingRecord.body));
			setConfig(parsed);
			setSelectedCatId((prev) =>
				parsed.categories.some((c) => c.id === prev) ? prev : parsed.categories[0]?.id || '',
			);
		}
	}, [existingRecord?.body]);

	const selectedCategory = useMemo(
		() => config.categories.find((c) => c.id === selectedCatId) || config.categories[0] || null,
		[config.categories, selectedCatId],
	);

	function updateCategory(catId: string, updater: (cat: RequirementCategoryConfig) => RequirementCategoryConfig) {
		setConfig((prev) => ({
			...prev,
			categories: prev.categories.map((c) => (c.id === catId ? updater(c) : c)),
		}));
	}

	function addCategory() {
		const index = config.categories.length + 1;
		const newCat: RequirementCategoryConfig = {
			id: `service-${Date.now()}`,
			name: `New Service ${index}`,
			description: 'Custom project scope & specialist matching',
			active: true,
			sortOrder: index,
			matchKeywords: [],
			questions: [
				{
					id: `q-${Date.now()}`,
					question: 'What type of property is it?',
					options: ['Home', 'Office', 'Shop', 'Commercial building', 'Other'],
				},
			],
		};
		setConfig((prev) => ({
			...prev,
			categories: [...prev.categories, newCat],
		}));
		setSelectedCatId(newCat.id);
	}

	function deleteCategory(catId: string) {
		if (config.categories.length <= 1) {
			notify('error', 'At least one service category is required.');
			return;
		}
		const next = config.categories.filter((c) => c.id !== catId);
		setConfig({ categories: next });
		if (selectedCatId === catId) {
			setSelectedCatId(next[0]?.id || '');
		}
	}

	function addQuestion(catId: string) {
		const newQ: RequirementQuestion = {
			id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
			question: 'New project question?',
			options: ['Option 1', 'Option 2', 'Option 3'],
		};
		updateCategory(catId, (cat) => ({
			...cat,
			questions: [...cat.questions, newQ],
		}));
	}

	function updateQuestion(catId: string, qId: string, patch: Partial<RequirementQuestion>) {
		updateCategory(catId, (cat) => ({
			...cat,
			questions: cat.questions.map((q) => (q.id === qId ? { ...q, ...patch } : q)),
		}));
	}

	function moveQuestion(catId: string, index: number, dir: -1 | 1) {
		updateCategory(catId, (cat) => {
			const target = index + dir;
			if (target < 0 || target >= cat.questions.length) return cat;
			const next = [...cat.questions];
			const [item] = next.splice(index, 1);
			next.splice(target, 0, item);
			return { ...cat, questions: next };
		});
	}

	function deleteQuestion(catId: string, qId: string) {
		updateCategory(catId, (cat) => ({
			...cat,
			questions: cat.questions.filter((q) => q.id !== qId),
		}));
	}

	async function handleSave() {
		setSaving(true);
		try {
			const normalized: RequirementFormsConfig = {
				categories: config.categories.map((cat, idx) => ({
					...cat,
					id: cat.id || slugify(cat.name) || `cat-${idx + 1}`,
					name: cat.name.trim() || `Category ${idx + 1}`,
					sortOrder: idx + 1,
					questions: cat.questions.map((q) => ({
						...q,
						question: q.question.trim() || 'Untitled question',
						options: q.options.map((o) => o.trim()).filter(Boolean).slice(0, 5),
					})),
				})),
			};

			const payload = {
				key: REQUIREMENT_FORMS_CONTENT_KEY,
				title: 'Customer Requirement Forms',
				body: JSON.stringify(normalized),
			};

			if (existingRecord) {
				await contentRecords.update(existingRecord.id, payload);
			} else {
				await contentRecords.create(payload);
			}
			setConfig(normalized);
			notify('success', 'Customer requirement forms saved.');
		} catch (err) {
			notify('error', err instanceof Error ? err.message : 'Unable to save requirement forms.');
		} finally {
			setSaving(false);
		}
	}

	function handleResetDefaults() {
		setConfig(DEFAULT_REQUIREMENT_FORMS);
		setSelectedCatId(DEFAULT_REQUIREMENT_FORMS.categories[0]?.id || '');
		notify('success', 'Loaded default categories & questions. Click Save changes to publish.');
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E4E4E7] rounded-lg p-4">
				<div>
					<h3 className="font-display text-base font-semibold text-[#18181B]">
						Customer Requirement Form Builder
					</h3>
					<p className="text-xs text-[#71717A] mt-0.5">
						Add service categories, edit questions, and manage up to 5 multiple-choice options per question.
					</p>
				</div>
				<div className="flex items-center gap-2">
					<AdminButton type="button" variant="secondary" size="sm" onClick={handleResetDefaults}>
						<RotateCcw size={14} aria-hidden="true" />
						<span>Reset defaults</span>
					</AdminButton>
					<AdminButton type="button" size="sm" onClick={() => void handleSave()} loading={saving}>
						<Save size={14} aria-hidden="true" />
						<span>Save changes</span>
					</AdminButton>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 items-start">
				{/* Category Rail */}
				<div className="bg-white border border-[#E4E4E7] rounded-lg p-3 space-y-2">
					<div className="flex items-center justify-between px-1 pb-1 border-b border-[#E4E4E7]">
						<span className="text-xs font-medium text-[#52525B]">Service categories</span>
						<button
							type="button"
							onClick={addCategory}
							className="inline-flex items-center gap-1 text-xs font-medium text-[#18181B] hover:text-[#456818] px-2 py-1 rounded-md hover:bg-[#F7F5F3] transition-colors"
						>
							<Plus size={13} aria-hidden="true" />
							<span>Add</span>
						</button>
					</div>

					<div className="space-y-1">
						{config.categories.map((cat) => {
							const active = selectedCategory?.id === cat.id;
							return (
								<button
									key={cat.id}
									type="button"
									onClick={() => setSelectedCatId(cat.id)}
									className={`w-full text-left px-3 py-2.5 rounded-md border transition-colors duration-150 ${
										active
											? 'bg-[#18181B] text-white border-[#18181B]'
											: 'bg-white text-[#18181B] border-transparent hover:bg-[#F7F5F3]'
									}`}
								>
									<div className="flex items-center justify-between gap-2">
										<span className="text-sm font-medium truncate">{cat.name}</span>
										<span
											className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${
												active ? 'bg-white/15 text-white' : 'bg-[#F7F5F3] text-[#71717A]'
											}`}
										>
											{cat.questions.length}Q
										</span>
									</div>
									{!cat.active && (
										<span className="inline-block mt-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#FFDAD6] text-[#93000A]">
											Hidden
										</span>
									)}
								</button>
							);
						})}
					</div>
				</div>

				{/* Selected Category Editor */}
				{selectedCategory && (
					<div className="bg-white border border-[#E4E4E7] rounded-lg p-5 space-y-5">
						<div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E4E4E7]">
							<div className="flex-1 min-w-[240px] space-y-3">
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
									<div>
										<label className="block text-xs font-medium text-[#52525B] mb-1">
											Category name
										</label>
										<AdminInput
											value={selectedCategory.name}
											onChange={(e) =>
												updateCategory(selectedCategory.id, (c) => ({ ...c, name: e.target.value }))
											}
										/>
									</div>
									<div>
										<label className="block text-xs font-medium text-[#52525B] mb-1">
											Contractor match keywords (comma-separated)
										</label>
										<AdminInput
											value={selectedCategory.matchKeywords.join(', ')}
											onChange={(e) =>
												updateCategory(selectedCategory.id, (c) => ({
													...c,
													matchKeywords: e.target.value
														.split(',')
														.map((s) => s.trim())
														.filter(Boolean),
												}))
											}
											placeholder="interior, modular kitchen, renovation"
										/>
									</div>
								</div>

								<div>
									<label className="block text-xs font-medium text-[#52525B] mb-1">
										Short subtitle shown to customers
									</label>
									<AdminInput
										value={selectedCategory.description}
										onChange={(e) =>
											updateCategory(selectedCategory.id, (c) => ({
												...c,
												description: e.target.value,
											}))
										}
									/>
								</div>
							</div>

							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={() =>
										updateCategory(selectedCategory.id, (c) => ({ ...c, active: !c.active }))
									}
									className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
										selectedCategory.active
											? 'bg-[#E7F2D8] text-[#263D09] border-[#E7F2D8]'
											: 'bg-[#F7F5F3] text-[#71717A] border-[#E4E4E7]'
									}`}
								>
									{selectedCategory.active && <Check size={12} />}
									<span>{selectedCategory.active ? 'Visible in form' : 'Hidden'}</span>
								</button>
								<button
									type="button"
									onClick={() => deleteCategory(selectedCategory.id)}
									className="p-2 rounded-md border border-[#FFDAD6] bg-[#FFDAD6]/40 text-[#93000A] hover:bg-[#FFDAD6] transition-colors"
									title="Delete category"
									aria-label="Delete category"
								>
									<Trash2 size={14} />
								</button>
							</div>
						</div>

						<div className="space-y-3">
							<div className="flex items-center justify-between">
								<h4 className="text-sm font-semibold text-[#18181B]">
									Questions ({selectedCategory.questions.length})
								</h4>
								<AdminButton
									type="button"
									variant="secondary"
									size="sm"
									onClick={() => addQuestion(selectedCategory.id)}
								>
									<Plus size={14} aria-hidden="true" />
									<span>Add question</span>
								</AdminButton>
							</div>

							<div className="space-y-3">
								{selectedCategory.questions.map((q, qIndex) => (
									<div
										key={q.id}
										className="p-4 rounded-lg bg-[#F7F5F3] border border-[#E4E4E7] space-y-3"
									>
										<div className="flex items-center gap-2">
											<span className="font-mono text-xs font-semibold text-[#456818] bg-[#E7F2D8] px-2 py-0.5 rounded-full shrink-0">
												Q{qIndex + 1}
											</span>
											<AdminInput
												value={q.question}
												onChange={(e) =>
													updateQuestion(selectedCategory.id, q.id, {
														question: e.target.value,
													})
												}
												placeholder="Question text"
												className="bg-white"
											/>
											<div className="flex items-center gap-1 shrink-0">
												<button
													type="button"
													onClick={() => moveQuestion(selectedCategory.id, qIndex, -1)}
													disabled={qIndex === 0}
													className="p-1.5 rounded-md border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#18181B] disabled:opacity-40"
													aria-label="Move question up"
												>
													<ArrowUp size={13} />
												</button>
												<button
													type="button"
													onClick={() => moveQuestion(selectedCategory.id, qIndex, 1)}
													disabled={qIndex === selectedCategory.questions.length - 1}
													className="p-1.5 rounded-md border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#18181B] disabled:opacity-40"
													aria-label="Move question down"
												>
													<ArrowDown size={13} />
												</button>
												<button
													type="button"
													onClick={() => deleteQuestion(selectedCategory.id, q.id)}
													className="p-1.5 rounded-md border border-[#FFDAD6] bg-white text-[#93000A] hover:bg-[#FFDAD6]"
													aria-label="Delete question"
												>
													<Trash2 size={13} />
												</button>
											</div>
										</div>

										<div className="space-y-1.5 pl-1">
											<div className="flex items-center justify-between">
												<span className="text-[11px] font-medium text-[#52525B]">
													Answer options (max 5)
												</span>
												{q.options.length < 5 && (
													<button
														type="button"
														onClick={() =>
															updateQuestion(selectedCategory.id, q.id, {
																options: [...q.options, `Option ${q.options.length + 1}`],
															})
														}
														className="text-[11px] font-medium text-[#18181B] hover:underline"
													>
														+ Add option
													</button>
												)}
											</div>
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
												{q.options.map((opt, optIdx) => (
													<div key={optIdx} className="flex items-center gap-1.5">
														<AdminInput
															value={opt}
															onChange={(e) => {
																const nextOpts = [...q.options];
																nextOpts[optIdx] = e.target.value;
																updateQuestion(selectedCategory.id, q.id, {
																	options: nextOpts,
																});
															}}
															className="h-8 text-xs bg-white"
															placeholder={`Option ${optIdx + 1}`}
														/>
														{q.options.length > 1 && (
															<button
																type="button"
																onClick={() => {
																	const nextOpts = q.options.filter(
																		(_, i) => i !== optIdx,
																	);
																	updateQuestion(selectedCategory.id, q.id, {
																		options: nextOpts,
																	});
																}}
																className="p-1.5 text-[#71717A] hover:text-[#93000A]"
																aria-label="Remove option"
															>
																<Trash2 size={12} />
															</button>
														)}
													</div>
												))}
											</div>
										</div>
									</div>
								))}
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
