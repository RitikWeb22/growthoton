'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';

const Toaster = ({ ...props }: ToasterProps) => {
	return (
		<Sonner
			theme="light"
			richColors
			position="top-right"
			closeButton
			className="toaster group"
			toastOptions={{
				classNames: {
					toast:
						'group toast group-[.toaster]:bg-white group-[.toaster]:text-slate-900 group-[.toaster]:border-slate-200 group-[.toaster]:shadow-lg',
					description: 'group-[.toast]:text-slate-500',
					actionButton:
						'group-[.toast]:bg-[#0a58ca] group-[.toast]:text-white',
					cancelButton:
						'group-[.toast]:bg-slate-100 group-[.toast]:text-slate-700',
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };
