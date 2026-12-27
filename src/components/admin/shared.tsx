'use client';

import { useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { createPortal } from 'react-dom';
import {
	AlertCircle,
	Building2,
	ClipboardList,
	FileText,
	Layers,
	LayoutDashboard,
	ListChecks,
	Loader2,
	SlidersHorizontal,
	Settings,
	TrendingUp,
	UserPlus,
	X,
} from 'lucide-react';

export type AdminTab =
	| 'overview'
	| 'contractors'
	| 'categories'
	| 'leads'
	| 'marketing_leads'
	| 'registrations'
	| 'homepage_control'
	| 'requirement_forms'
	| 'content'
	| 'settings';

export interface NavItem {
	id: AdminTab;
	label: string;
	icon: typeof LayoutDashboard;
	badgeKey?: 'newLeads' | 'newMarketing' | 'newRegistrations';
}

export const NAV_GROUPS: { group: string; items: NavItem[] }[] = [
	{
		group: 'Operations',
		items: [
			{ id: 'overview', label: 'Overview', icon: LayoutDashboard },
			{ id: 'leads', label: 'Quote requests', icon: ClipboardList, badgeKey: 'newLeads' },
			{ id: 'marketing_leads', label: 'Marketing requests', icon: TrendingUp, badgeKey: 'newMarketing' },
			{ id: 'registrations', label: 'Applications', icon: UserPlus, badgeKey: 'newRegistrations' },
		],
	},
	{
		group: 'Directory',
		items: [
			{ id: 'contractors', label: 'Specialists', icon: Building2 },
			{ id: 'categories', label: 'Categories', icon: Layers },
		],
	},
	{
		group: 'Platform',
		items: [
			{ id: 'homepage_control', label: 'Homepage control', icon: SlidersHorizontal },
			{ id: 'requirement_forms', label: 'Requirement forms', icon: ListChecks },
			{ id: 'content', label: 'Website content', icon: FileText },
			{ id: 'settings', label: 'Admin settings', icon: Settings },
		],
	},
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export const STATUS_BADGE_MAP: Record<string, string> = {
	New: 'bg-[#10291a] text-[#c6f35c] border-[#10291a]',
	Contacted: 'bg-[#e7ebe8] text-[#10291a] border-[#10291a]/15',
	Assigned: 'bg-[#f6f7f4] text-[#10291a] border-[#10291a]/20',
	'In Progress': 'bg-[#f6f7f4] text-[#2c4434] border-[#10291a]/12',
	Reviewed: 'bg-[#f6f7f4] text-[#2c4434] border-[#10291a]/12',
	Converted: 'bg-[#c6f35c] text-[#10291a] border-[#c6f35c]',
	Approved: 'bg-[#c6f35c] text-[#10291a] border-[#c6f35c]',
	Closed: 'bg-[#e7ebe8] text-[#2c4434] border-[#10291a]/10',
	Lost: 'bg-[#FFDAD6] text-[#93000A] border-[#FFDAD6]',
};

export function StatusPill({ status }: { status?: string }) {
	const value = status || 'New';
	const cls = STATUS_BADGE_MAP[value] || 'bg-[#f6f7f4] text-[#2c4434] border-[#10291a]/12';
	return (
		<span className={`inline-flex items-center px-2 py-0.5 rounded-[3px] font-mono text-[10px] font-medium uppercase tracking-[0.1em] border ${cls}`}>
			{value}
		</span>
	);
}

const CONTROL_BASE =
	'w-full rounded-md bg-[#F7F5F3] border border-[#E4E4E7] text-sm text-[#18181B] placeholder:text-[#71717A] focus:bg-white focus:border-[#18181B] outline-none transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed';

export function AdminInput({
	className = '',
	hasError,
	...props
}: InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
	return (
		<input
			{...props}
			className={`${CONTROL_BASE} h-10 px-3 ${hasError ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15' : ''} ${className}`}
		/>
	);
}

export function AdminSelect({
	className = '',
	hasError,
	...props
}: SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }) {
	return (
		<select
			{...props}
			className={`${CONTROL_BASE} h-10 px-3 ${hasError ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15' : ''} ${className}`}
		/>
	);
}

export function AdminTextarea({
	className = '',
	hasError,
	...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }) {
	return (
		<textarea
			{...props}
			className={`${CONTROL_BASE} px-3 py-2.5 leading-relaxed ${hasError ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15' : ''} ${className}`}
		/>
	);
}

export function Field({
	label,
	htmlFor,
	required,
	hint,
	error,
	children,
}: {
	label: string;
	htmlFor?: string;
	required?: boolean;
	hint?: string;
	error?: string;
	children: ReactNode;
}) {
	return (
		<div className="space-y-1.5">
			<label htmlFor={htmlFor} className="block text-[13px] font-medium text-slate-700">
				{label}
				{required && <span className="text-rose-600 ml-0.5">*</span>}
			</label>
			{children}
			{error ? (
				<p className="text-xs text-rose-600 m-0">{error}</p>
			) : hint ? (
				<p className="text-[11px] text-slate-500 m-0">{hint}</p>
			) : null}
		</div>
	);
}

export function FormSection({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<section className="rounded-lg bg-[#F7F5F3] border border-[#E4E4E7] p-4 space-y-3.5">
			<h4 className="font-display text-[12px] font-semibold text-[#52525B] m-0">{title}</h4>
			{children}
		</section>
	);
}

export function FormErrorBanner({ message }: { message: string }) {
	if (!message) return null;
	return (
		<div
			role="alert"
			className="flex items-start gap-2.5 rounded-md bg-[#FFDAD6] px-3.5 py-2.5 text-[13px] text-[#93000A]"
		>
			<AlertCircle size={16} className="shrink-0 mt-0.5 text-[#BA1A1A]" aria-hidden="true" />
			<span>{message}</span>
		</div>
	);
}

export function AdminButton({
	variant = 'primary',
	size = 'md',
	loading = false,
	className = '',
	disabled,
	children,
	...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
	size?: 'sm' | 'md';
	loading?: boolean;
}) {
	const variants = {
		primary: 'bg-[#18181B] hover:bg-[#27272A] text-white border border-transparent',
		secondary: 'bg-white hover:bg-[#F7F5F3] text-[#18181B] border border-[#E4E4E7] hover:border-[#71717A]',
		danger: 'bg-[#BA1A1A] hover:bg-[#93000A] text-white border border-transparent',
		ghost: 'bg-transparent hover:bg-[#F7F5F3] text-[#52525B] hover:text-[#18181B] border border-transparent',
	};
	const sizes = {
		sm: 'h-8 px-3 text-xs rounded-md',
		md: 'h-10 px-4 text-sm rounded-md',
	};

	return (
		<button
			{...props}
			disabled={disabled || loading}
			className={`inline-flex items-center justify-center gap-1.5 font-semibold active:scale-[0.98] transition-transform transition-colors disabled:opacity-55 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
		>
			{loading && <Loader2 size={size === 'sm' ? 13 : 15} className="animate-spin shrink-0" aria-hidden="true" />}
			{children}
		</button>
	);
}

export function Modal({
	title,
	onClose,
	maxWidth = 'max-w-2xl',
	children,
}: {
	title: string;
	onClose: () => void;
	maxWidth?: string;
	children: ReactNode;
}) {
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose();
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener('keydown', onKey);
		};
	}, [onClose]);

	if (!mounted) return null;

	return createPortal(
		<div
			className="fixed inset-0 z-[100] bg-[#18181B]/40 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose();
			}}
		>
			<div
				className={`bg-white rounded-lg w-full ${maxWidth} max-h-[min(88vh,calc(100dvh-2rem))] flex flex-col border border-[#E4E4E7] shadow-[0_24px_48px_-16px_rgba(24,24,27,0.25)] overflow-hidden`}
				role="dialog"
				aria-modal="true"
				aria-label={title}
			>
				<div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E4E7] shrink-0">
					<h3 className="font-display text-base font-semibold text-[#18181B] tracking-tight truncate pr-4">
						{title}
					</h3>
					<button
						type="button"
						onClick={onClose}
						className="p-1.5 rounded-md text-[#71717A] hover:text-[#18181B] hover:bg-[#F7F5F3] active:scale-95 transition-all duration-100 shrink-0"
						aria-label="Close modal"
					>
						<X size={18} />
					</button>
				</div>
				<div className="p-6 overflow-y-auto flex-1">{children}</div>
			</div>
		</div>,
		document.body,
	);
}

export function ConfirmDialog({
	open,
	title,
	description,
	confirmLabel = 'Delete',
	busy = false,
	onConfirm,
	onCancel,
}: {
	open: boolean;
	title: string;
	description: string;
	confirmLabel?: string;
	busy?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
}) {
	if (!open) return null;
	return (
		<Modal title={title} onClose={onCancel} maxWidth="max-w-md">
			<div className="space-y-5">
				<p className="text-sm text-slate-600 leading-relaxed m-0">{description}</p>
				<div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
					<AdminButton type="button" variant="secondary" onClick={onCancel} disabled={busy}>
						Cancel
					</AdminButton>
					<AdminButton type="button" variant="danger" onClick={onConfirm} loading={busy}>
						{confirmLabel}
					</AdminButton>
				</div>
			</div>
		</Modal>
	);
}
