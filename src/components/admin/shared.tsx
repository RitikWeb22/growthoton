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
	Loader2,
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
			{ id: 'leads', label: 'Customer leads', icon: ClipboardList, badgeKey: 'newLeads' },
			{ id: 'marketing_leads', label: 'Marketing leads', icon: TrendingUp, badgeKey: 'newMarketing' },
			{ id: 'registrations', label: 'Registrations', icon: UserPlus, badgeKey: 'newRegistrations' },
		],
	},
	{
		group: 'Directory',
		items: [
			{ id: 'contractors', label: 'Contractors', icon: Building2 },
			{ id: 'categories', label: 'Categories', icon: Layers },
		],
	},
	{
		group: 'Platform',
		items: [
			{ id: 'content', label: 'Website content', icon: FileText },
			{ id: 'settings', label: 'Admin settings', icon: Settings },
		],
	},
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export const STATUS_BADGE_MAP: Record<string, string> = {
	New: 'bg-blue-50 text-[#0a58ca] border-blue-200/80',
	Contacted: 'bg-amber-50 text-amber-800 border-amber-200/80',
	Assigned: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
	'In Progress': 'bg-orange-50 text-orange-800 border-orange-200/80',
	Reviewed: 'bg-amber-50 text-amber-800 border-amber-200/80',
	Converted: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
	Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
	Closed: 'bg-slate-100 text-slate-600 border-slate-200',
	Lost: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

export function StatusPill({ status }: { status?: string }) {
	const value = status || 'New';
	const cls = STATUS_BADGE_MAP[value] || 'bg-slate-100 text-slate-700 border-slate-200';
	return (
		<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
			{value}
		</span>
	);
}

const CONTROL_BASE =
	'w-full rounded-lg bg-slate-100/80 border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0a58ca] focus:ring-2 focus:ring-[#0a58ca]/15 outline-none transition-colors disabled:opacity-60 disabled:cursor-not-allowed';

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
		<section className="rounded-xl bg-slate-50/70 border border-slate-200/75 p-4 space-y-3.5">
			<h4 className="text-xs font-semibold text-slate-500 tracking-tight m-0">{title}</h4>
			{children}
		</section>
	);
}

export function FormErrorBanner({ message }: { message: string }) {
	if (!message) return null;
	return (
		<div
			role="alert"
			className="flex items-start gap-2.5 rounded-lg bg-rose-50 border border-rose-200/80 px-3.5 py-2.5 text-[13px] text-rose-800"
		>
			<AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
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
		primary: 'bg-[#0a58ca] hover:bg-[#084298] text-white border border-transparent',
		secondary: 'bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200',
		danger: 'bg-rose-600 hover:bg-rose-700 text-white border border-transparent',
		ghost: 'bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-transparent',
	};
	const sizes = {
		sm: 'h-8 px-3 text-xs rounded-lg',
		md: 'h-10 px-4 text-sm rounded-lg',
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
			className="fixed inset-0 z-[100] bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose();
			}}
		>
			<div
				className={`bg-white rounded-2xl w-full ${maxWidth} max-h-[min(88vh,calc(100dvh-2rem))] flex flex-col shadow-[0_0_0_1px_rgba(15,23,42,0.08),0_24px_48px_-16px_rgba(15,23,42,0.28)] overflow-hidden`}
				role="dialog"
				aria-modal="true"
				aria-label={title}
			>
				<div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 shrink-0">
					<h3 className="text-base font-bold text-slate-900 tracking-tight truncate pr-4">{title}</h3>
					<button
						type="button"
						onClick={onClose}
						className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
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
