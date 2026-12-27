'use client';

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
	ArrowLeft,
	ArrowRight,
	Check,
	CheckCircle2,
	ImagePlus,
	Loader2,
	MapPin,
	Phone,
	ShieldCheck,
	Trash2,
} from 'lucide-react';
import {
	DEFAULT_REQUIREMENT_FORMS,
	REQUIREMENT_FORMS_CONTENT_KEY,
	lookupCityFromPincode,
	parseRequirementFormsConfig,
	validateIndianMobile,
	validateIndianPincode,
	type LeadAnswerItem,
	type RequirementFormsConfig,
} from '@/lib/requirement-forms';

const DRAFT_STORAGE_KEY = 'growthoton_requirement_draft_v1';

interface FormDraft {
	stepIndex: number;
	phone: string;
	categoryId: string;
	pincode: string;
	answers: Record<string, string>;
	fullName: string;
	city: string;
	locality: string;
	details: string;
	submissionKey: string;
}

function createSubmissionKey(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID();
	}
	return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function emptyDraft(): FormDraft {
	return {
		stepIndex: 0,
		phone: '',
		categoryId: '',
		pincode: '',
		answers: {},
		fullName: '',
		city: '',
		locality: '',
		details: '',
		submissionKey: createSubmissionKey(),
	};
}

export function CustomerRequirementForm({
	compact = false,
	onSubmitted,
}: {
	compact?: boolean;
	onSubmitted?: (result: { leadCode: string; category: string; pincode: string }) => void;
}) {
	const [config, setConfig] = useState<RequirementFormsConfig>(DEFAULT_REQUIREMENT_FORMS);
	const [draft, setDraft] = useState<FormDraft>(emptyDraft);
	const [hydrated, setHydrated] = useState(false);
	const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
	const [error, setError] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [submittedLead, setSubmittedLead] = useState<{
		leadCode: string;
		category: string;
		pincode: string;
	} | null>(null);
	const [editingAutoCity, setEditingAutoCity] = useState(false);
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	// Load dynamic requirement form config from admin-managed content
	useEffect(() => {
		let cancelled = false;
		fetch(`/api/collections/content?perPage=50`, { cache: 'no-store' })
			.then((res) => (res.ok ? res.json() : null))
			.then((data) => {
				if (cancelled || !data?.items) return;
				const rec = (data.items as { key?: string; body?: string }[]).find(
					(item) => item.key === REQUIREMENT_FORMS_CONTENT_KEY,
				);
				if (rec?.body) {
					setConfig(parseRequirementFormsConfig(rec.body));
				}
			})
			.catch(() => {
				// fallback to defaults silently
			});
		return () => {
			cancelled = true;
		};
	}, []);

	// Restore draft progress from localStorage
	useEffect(() => {
		try {
			const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw) as Partial<FormDraft>;
				setDraft((prev) => ({
					...prev,
					...parsed,
					answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
					submissionKey: parsed.submissionKey || prev.submissionKey,
				}));
			}
		} catch {
			// ignore storage errors
		}
		setHydrated(true);
	}, []);

	// Persist draft progress on every change
	useEffect(() => {
		if (!hydrated || submittedLead) return;
		try {
			window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
		} catch {
			// ignore storage errors
		}
	}, [draft, hydrated, submittedLead]);

	// Cleanup object URLs on unmount
	useEffect(() => {
		return () => {
			for (const p of photos) {
				URL.revokeObjectURL(p.preview);
			}
		};
	}, [photos]);

	const activeCategories = useMemo(
		() => config.categories.filter((c) => c.active !== false),
		[config.categories],
	);

	const selectedCategory = useMemo(
		() => activeCategories.find((c) => c.id === draft.categoryId || c.name === draft.categoryId) || null,
		[activeCategories, draft.categoryId],
	);

	const categoryQuestions = useMemo(
		() => selectedCategory?.questions || [],
		[selectedCategory],
	);

	// Steps:
	// 0: Mobile number
	// 1: Work category
	// 2: PIN code
	// 3 .. 3 + categoryQuestions.length - 1: Category questions
	// 3 + categoryQuestions.length: Final customer details
	const totalSteps = 4 + categoryQuestions.length;
	const finalStepIndex = 3 + categoryQuestions.length;
	const currentStep = Math.min(draft.stepIndex, finalStepIndex);
	const progressPercent = Math.round(((currentStep + 1) / totalSteps) * 100);

	const detectedCity = useMemo(() => lookupCityFromPincode(draft.pincode), [draft.pincode]);

	function updateDraft(patch: Partial<FormDraft>) {
		setError('');
		setDraft((prev) => ({ ...prev, ...patch }));
	}

	function goNext() {
		setError('');

		if (currentStep === 0) {
			const res = validateIndianMobile(draft.phone);
			if (!res.valid) {
				setError(res.error || 'Invalid mobile number.');
				return;
			}
			updateDraft({ phone: res.cleaned, stepIndex: 1 });
			return;
		}

		if (currentStep === 1) {
			if (!selectedCategory) {
				setError('Please select the work you need.');
				return;
			}
			updateDraft({ stepIndex: 2 });
			return;
		}

		if (currentStep === 2) {
			const res = validateIndianPincode(draft.pincode);
			if (!res.valid) {
				setError(res.error || 'Invalid PIN code.');
				return;
			}
			const autoCity = lookupCityFromPincode(res.cleaned);
			updateDraft({
				pincode: res.cleaned,
				city: draft.city || autoCity,
				stepIndex: 3,
			});
			return;
		}

		if (currentStep >= 3 && currentStep < finalStepIndex) {
			const q = categoryQuestions[currentStep - 3];
			if (q && !draft.answers[q.id]) {
				setError('Please choose an option to continue.');
				return;
			}
			updateDraft({ stepIndex: currentStep + 1 });
		}
	}

	function goBack() {
		setError('');
		if (currentStep > 0) {
			updateDraft({ stepIndex: currentStep - 1 });
		}
	}

	function handleSelectOption(questionId: string, option: string) {
		setError('');
		setDraft((prev) => ({
			...prev,
			answers: { ...prev.answers, [questionId]: option },
		}));
	}

	function handlePhotoSelect(e: ChangeEvent<HTMLInputElement>) {
		const files = Array.from(e.target.files || []);
		if (!files.length) return;
		const remaining = Math.max(0, 5 - photos.length);
		const picked = files.slice(0, remaining).filter((f) => f.type.startsWith('image/') && f.size <= 8 * 1024 * 1024);
		if (picked.length < files.slice(0, remaining).length) {
			setError('Only image files under 8 MB are allowed (max 5 photos).');
		} else {
			setError('');
		}
		const next = picked.map((file) => ({
			file,
			preview: URL.createObjectURL(file),
		}));
		setPhotos((prev) => [...prev, ...next]);
		if (fileInputRef.current) fileInputRef.current.value = '';
	}

	function removePhoto(index: number) {
		setPhotos((prev) => {
			const copy = [...prev];
			const [removed] = copy.splice(index, 1);
			if (removed) URL.revokeObjectURL(removed.preview);
			return copy;
		});
	}

	async function handleFinalSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		if (submitting) return;
		setError('');

		const mobileRes = validateIndianMobile(draft.phone);
		if (!mobileRes.valid) {
			setError(mobileRes.error || 'Invalid mobile number.');
			return;
		}
		const pinRes = validateIndianPincode(draft.pincode);
		if (!pinRes.valid) {
			setError(pinRes.error || 'Invalid PIN code.');
			return;
		}
		if (!selectedCategory) {
			setError('Please select a service category.');
			return;
		}
		if (!draft.fullName.trim()) {
			setError('Please enter your full name.');
			return;
		}

		const resolvedCity = (draft.city || detectedCity).trim();
		if (!resolvedCity) {
			setError('Please enter your city.');
			return;
		}
		if (!draft.locality.trim()) {
			setError('Please enter your area or locality.');
			return;
		}

		const structuredAnswers: LeadAnswerItem[] = categoryQuestions
			.map((q) => ({
				questionId: q.id,
				question: q.question,
				answer: draft.answers[q.id] || '',
			}))
			.filter((a) => a.answer);

		const summaryLines = [
			...structuredAnswers.map((a) => `${a.question} ${a.answer}`),
			draft.details.trim() ? `Additional details: ${draft.details.trim()}` : '',
		].filter(Boolean);

		setSubmitting(true);
		try {
			const fd = new FormData();
			fd.append('name', draft.fullName.trim());
			fd.append('phone', mobileRes.cleaned);
			fd.append('pincode', pinRes.cleaned);
			fd.append('city', resolvedCity);
			fd.append('locality', draft.locality.trim());
			fd.append('location', `${draft.locality.trim()}, ${resolvedCity} (${pinRes.cleaned})`);
			fd.append('category', selectedCategory.name);
			fd.append('message', summaryLines.join('\n'));
			fd.append('answers', JSON.stringify(structuredAnswers));
			fd.append('submission_key', draft.submissionKey);
			for (const p of photos) {
				fd.append('photos', p.file);
			}

			const res = await fetch('/api/collections/leads', {
				method: 'POST',
				body: fd,
			});

			const data = await res.json().catch(() => ({}));
			if (!res.ok) {
				throw new Error(data?.error || 'Unable to submit your request. Please try again.');
			}

			const leadCode = String(data?.item?.lead_code || 'GRW-NEW');
			const result = {
				leadCode,
				category: selectedCategory.name,
				pincode: pinRes.cleaned,
			};

			try {
				window.localStorage.removeItem(DRAFT_STORAGE_KEY);
			} catch {
				// ignore
			}

			setSubmittedLead(result);
			onSubmitted?.(result);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
		} finally {
			setSubmitting(false);
		}
	}

	function handleReset() {
		for (const p of photos) URL.revokeObjectURL(p.preview);
		setPhotos([]);
		setSubmittedLead(null);
		setEditingAutoCity(false);
		setError('');
		const fresh = emptyDraft();
		setDraft(fresh);
		try {
			window.localStorage.removeItem(DRAFT_STORAGE_KEY);
		} catch {
			// ignore
		}
	}

	if (submittedLead) {
		return (
			<div className="crf-success" role="status" aria-live="polite">
				<div className="crf-success-badge">
					<CheckCircle2 size={24} aria-hidden="true" />
				</div>
				<span className="crf-lead-id">Lead ID: {submittedLead.leadCode}</span>
				<h3 className="crf-success-title">Request submitted</h3>
				<p className="crf-success-msg">
					Thank you! Your request has been submitted successfully. We are looking for suitable contractors for
					your project.
				</p>
				<div className="crf-success-meta">
					<span>{submittedLead.category}</span>
					<span>PIN {submittedLead.pincode}</span>
				</div>
				<button type="button" className="crf-btn-secondary" onClick={handleReset}>
					Submit another request
				</button>
			</div>
		);
	}

	const activeQuestion =
		currentStep >= 3 && currentStep < finalStepIndex ? categoryQuestions[currentStep - 3] : null;

	return (
		<div className={`crf-root${compact ? ' is-compact' : ''}`}>
			{/* Progress Header */}
			<div className="crf-progress-wrap">
				<div className="crf-progress-meta">
					<span className="crf-step-label">
						Step {currentStep + 1} of {totalSteps}
					</span>
					<span className="crf-step-pct">{progressPercent}%</span>
				</div>
				<div
					className="crf-progress-track"
					role="progressbar"
					aria-valuenow={progressPercent}
					aria-valuemin={0}
					aria-valuemax={100}
				>
					<div className="crf-progress-fill" style={{ width: `${progressPercent}%` }} />
				</div>
			</div>

			{error && (
				<div className="crf-error" role="alert">
					{error}
				</div>
			)}

			{/* Step 0: Mobile Number */}
			{currentStep === 0 && (
				<div className="crf-step">
					<h3 className="crf-question">What is your mobile number?</h3>
					<p className="crf-helper">
						Enter your 10-digit mobile number so matching contractors can reach you with estimates.
					</p>

					<div className="crf-phone-wrap">
						<span className="crf-phone-prefix" aria-hidden="true">
							<Phone size={15} />
							+91
						</span>
						<input
							type="tel"
							inputMode="numeric"
							autoComplete="tel-national"
							maxLength={10}
							value={draft.phone}
							onChange={(e) => {
								const onlyDigits = e.target.value.replace(/\D/g, '').slice(0, 10);
								updateDraft({ phone: onlyDigits });
							}}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									goNext();
								}
							}}
							placeholder="98110 12345"
							aria-label="10-digit mobile number"
							className="crf-input crf-phone-input"
							autoFocus
						/>
					</div>

					<div className="crf-trust-note">
						<ShieldCheck size={14} aria-hidden="true" />
						<span>Private &amp; secure. Shared only with matched contractors.</span>
					</div>

					<div className="crf-actions is-end">
						<button type="button" className="crf-btn-primary" onClick={goNext}>
							<span>Next</span>
							<ArrowRight size={16} aria-hidden="true" />
						</button>
					</div>
				</div>
			)}

			{/* Step 1: Select Work Required */}
			{currentStep === 1 && (
				<div className="crf-step">
					<h3 className="crf-question">What work do you need?</h3>
					<p className="crf-helper">Choose a service category to answer a few quick project questions.</p>

					<div className="crf-options" role="radiogroup" aria-label="Select work required">
						{activeCategories.map((cat) => {
							const selected = selectedCategory?.id === cat.id;
							return (
								<button
									key={cat.id}
									type="button"
									role="radio"
									aria-checked={selected}
									className={`crf-option${selected ? ' is-selected' : ''}`}
									onClick={() => updateDraft({ categoryId: cat.id })}
								>
									<span className="crf-option-text">
										<strong>{cat.name}</strong>
										{cat.description && <small>{cat.description}</small>}
									</span>
									<span className="crf-radio" aria-hidden="true">
										{selected && <Check size={13} strokeWidth={2.5} />}
									</span>
								</button>
							);
						})}
					</div>

					<div className="crf-actions">
						<button type="button" className="crf-btn-secondary" onClick={goBack}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back</span>
						</button>
						<button type="button" className="crf-btn-primary" onClick={goNext}>
							<span>Next</span>
							<ArrowRight size={16} aria-hidden="true" />
						</button>
					</div>
				</div>
			)}

			{/* Step 2: Enter PIN Code */}
			{currentStep === 2 && (
				<div className="crf-step">
					<h3 className="crf-question">Where do you need this work?</h3>
					<p className="crf-helper">Enter your 6-digit PIN code to find contractors who serve your area.</p>

					<div className="crf-pin-wrap">
						<MapPin size={16} className="crf-pin-icon" aria-hidden="true" />
						<input
							type="text"
							inputMode="numeric"
							autoComplete="postal-code"
							maxLength={6}
							value={draft.pincode}
							onChange={(e) => {
								const onlyDigits = e.target.value.replace(/\D/g, '').slice(0, 6);
								updateDraft({ pincode: onlyDigits });
							}}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									goNext();
								}
							}}
							placeholder="110084"
							aria-label="6-digit PIN code"
							className="crf-input crf-pin-input"
							autoFocus
						/>
					</div>

					{draft.pincode.length === 6 && detectedCity && (
						<div className="crf-pin-detected">
							<CheckCircle2 size={14} aria-hidden="true" />
							<span>Identified city: {detectedCity}</span>
						</div>
					)}

					<div className="crf-actions">
						<button type="button" className="crf-btn-secondary" onClick={goBack}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back</span>
						</button>
						<button type="button" className="crf-btn-primary" onClick={goNext}>
							<span>Next</span>
							<ArrowRight size={16} aria-hidden="true" />
						</button>
					</div>
				</div>
			)}

			{/* Steps 3..N: Category-Specific Questions (One Question Per Screen) */}
			{activeQuestion && (
				<div className="crf-step" key={activeQuestion.id}>
					<div className="crf-cat-chip">{selectedCategory?.name}</div>
					<h3 className="crf-question">{activeQuestion.question}</h3>

					<div className="crf-options" role="radiogroup" aria-label={activeQuestion.question}>
						{activeQuestion.options.slice(0, 5).map((opt) => {
							const selected = draft.answers[activeQuestion.id] === opt;
							return (
								<button
									key={opt}
									type="button"
									role="radio"
									aria-checked={selected}
									className={`crf-option${selected ? ' is-selected' : ''}`}
									onClick={() => handleSelectOption(activeQuestion.id, opt)}
								>
									<span className="crf-option-text">
										<strong>{opt}</strong>
									</span>
									<span className="crf-radio" aria-hidden="true">
										{selected && <Check size={13} strokeWidth={2.5} />}
									</span>
								</button>
							);
						})}
					</div>

					<div className="crf-actions">
						<button type="button" className="crf-btn-secondary" onClick={goBack}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back</span>
						</button>
						<button type="button" className="crf-btn-primary" onClick={goNext}>
							<span>Next</span>
							<ArrowRight size={16} aria-hidden="true" />
						</button>
					</div>
				</div>
			)}

			{/* Final Step: Customer Details */}
			{currentStep === finalStepIndex && (
				<form className="crf-step" onSubmit={handleFinalSubmit} noValidate>
					<div className="crf-summary-pills">
						<span>{selectedCategory?.name}</span>
						<span>+91 {draft.phone}</span>
						<span>PIN {draft.pincode}</span>
					</div>

					<h3 className="crf-question">Almost done. Who should we contact?</h3>
					<p className="crf-helper">Add your name and locality so we can match nearby specialists.</p>

					<div className="crf-fields">
						<div className="crf-field">
							<label htmlFor="crf-fullname">
								Full Name <span className="crf-req">*</span>
							</label>
							<input
								id="crf-fullname"
								type="text"
								value={draft.fullName}
								onChange={(e) => updateDraft({ fullName: e.target.value })}
								placeholder="e.g. Aarav Sharma"
								className="crf-input"
								required
							/>
						</div>

						{(!detectedCity || editingAutoCity) ? (
							<div className="crf-field">
								<label htmlFor="crf-city">
									City <span className="crf-req">*</span>
								</label>
								<input
									id="crf-city"
									type="text"
									value={draft.city}
									onChange={(e) => updateDraft({ city: e.target.value })}
									placeholder="e.g. New Delhi"
									className="crf-input"
									required
								/>
							</div>
						) : (
							<div className="crf-pin-detected">
								<CheckCircle2 size={14} aria-hidden="true" />
								<span>City: {draft.city || detectedCity}</span>
								<button
									type="button"
									className="crf-inline-link"
									onClick={() => setEditingAutoCity(true)}
								>
									Change
								</button>
							</div>
						)}

						<div className="crf-field">
							<label htmlFor="crf-locality">
								Area / Locality <span className="crf-req">*</span>
							</label>
							<input
								id="crf-locality"
								type="text"
								value={draft.locality}
								onChange={(e) => updateDraft({ locality: e.target.value })}
								placeholder="e.g. Burari, Sector 14, Indiranagar"
								className="crf-input"
								required
							/>
						</div>

						<div className="crf-field">
							<label htmlFor="crf-details">
								Additional Project Details <span className="crf-opt">(optional)</span>
							</label>
							<textarea
								id="crf-details"
								rows={3}
								value={draft.details}
								onChange={(e) => updateDraft({ details: e.target.value })}
								placeholder="Share any measurements, site access notes, or specific preferences..."
								className="crf-textarea"
							/>
						</div>

						<div className="crf-field">
							<label htmlFor="crf-photos">
								Upload Project Photos <span className="crf-opt">(optional, up to 5)</span>
							</label>
							<input
								ref={fileInputRef}
								id="crf-photos"
								type="file"
								accept="image/*"
								multiple
								onChange={handlePhotoSelect}
								className="sr-only"
							/>
							<div className="crf-photo-bar">
								<button
									type="button"
									className="crf-upload-btn"
									onClick={() => fileInputRef.current?.click()}
									disabled={photos.length >= 5}
								>
									<ImagePlus size={15} aria-hidden="true" />
									<span>{photos.length > 0 ? `Add photos (${photos.length}/5)` : 'Choose project photos'}</span>
								</button>
							</div>
							{photos.length > 0 && (
								<div className="crf-photo-grid">
									{photos.map((p, idx) => (
										<div key={p.preview} className="crf-photo-thumb">
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img src={p.preview} alt={`Project photo ${idx + 1}`} />
											<button
												type="button"
												className="crf-photo-remove"
												onClick={() => removePhoto(idx)}
												aria-label={`Remove photo ${idx + 1}`}
											>
												<Trash2 size={12} aria-hidden="true" />
											</button>
										</div>
									))}
								</div>
							)}
						</div>
					</div>

					<div className="crf-actions">
						<button type="button" className="crf-btn-secondary" onClick={goBack} disabled={submitting}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back</span>
						</button>
						<button type="submit" className="crf-btn-primary" disabled={submitting}>
							{submitting ? (
								<>
									<Loader2 size={16} className="animate-spin" aria-hidden="true" />
									<span>Submitting...</span>
								</>
							) : (
								<>
									<span>Find Matching Contractors</span>
									<ArrowRight size={16} aria-hidden="true" />
								</>
							)}
						</button>
					</div>
				</form>
			)}
		</div>
	);
}
