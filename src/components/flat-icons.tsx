import type { SVGProps } from 'react';

export type FlatIconKey =
	| 'construction'
	| 'interior'
	| 'renovation'
	| 'electrical'
	| 'plumbing'
	| 'painting'
	| 'architecture'
	| 'hvac'
	| 'waterproofing'
	| 'maintenance'
	| 'directory'
	| 'meta-ads'
	| 'google-ads'
	| 'social-media'
	| 'profile-optimization'
	| 'local-seo'
	| 'website-development'
	| 'lead-generation'
	| 'brand-presence';

export function resolveTradeFlatIcon(nameOrIcon?: string): FlatIconKey {
	const key = (nameOrIcon || '').trim().toLowerCase();
	if (key.includes('construct') || key.includes('civil') || key === 'hardhat') return 'construction';
	if (key.includes('interior') || key === 'sofa') return 'interior';
	if (key.includes('renovat') || key === 'hammer') return 'renovation';
	if (key.includes('electr') || key === 'zap') return 'electrical';
	if (key.includes('plumb') || key === 'droplets') return 'plumbing';
	if (key.includes('paint') || key === 'paintbrush') return 'painting';
	if (key.includes('archit') || key === 'compass') return 'architecture';
	if (key.includes('hvac') || key.includes('ac') || key === 'wind') return 'hvac';
	if (key.includes('waterproof') || key === 'shield') return 'waterproofing';
	if (key.includes('maint') || key === 'wrench') return 'maintenance';
	if (key.includes('meta') || key === 'megaphone') return 'meta-ads';
	if (key.includes('google') || key === 'search') return 'google-ads';
	if (key.includes('social') || key === 'share2') return 'social-media';
	if (key.includes('profile') || key === 'mappin') return 'profile-optimization';
	if (key.includes('seo') || key === 'trendingup') return 'local-seo';
	if (key.includes('website') || key === 'globe') return 'website-development';
	if (key.includes('lead') || key === 'target') return 'lead-generation';
	if (key.includes('brand') || key === 'sparkles') return 'brand-presence';
	if (key.includes('directory') || key === 'building2') return 'directory';
	return 'construction';
}

interface FlatIconProps extends SVGProps<SVGSVGElement> {
	name: string;
	size?: number;
}

export function FlatIcon({ name, size = 34, className, ...rest }: FlatIconProps) {
	const id = resolveTradeFlatIcon(name);
	const common = {
		width: size,
		height: size,
		viewBox: '0 0 48 48',
		fill: 'none',
		xmlns: 'http://www.w3.org/2000/svg',
		className,
		'aria-hidden': true as const,
		...rest,
	};

	switch (id) {
		case 'construction':
			// Yellow safety hardhat with blue badge
			return (
				<svg {...common}>
					<path d="M8 31C8 19.954 15.163 11 24 11C32.837 11 40 19.954 40 31H8Z" fill="#F5B82E" />
					<path d="M24 11C30 11 35.5 16.5 37.8 24H40C40 16 33 11 24 11Z" fill="#E09F18" />
					<rect x="20.5" y="9" width="7" height="17" rx="3.5" fill="#FCD34D" />
					<rect x="5" y="30" width="38" height="5.5" rx="2.75" fill="#0B2140" />
					<rect x="21" y="21" width="6" height="5" rx="1.5" fill="#0A58CA" />
					<path d="M13 35.5H35V37C35 38.657 33.657 40 32 40H16C14.343 40 13 38.657 13 37V35.5Z" fill="#CBD5E1" />
				</svg>
			);

		case 'interior':
			// Warm terracotta sofa with pillows and wooden legs
			return (
				<svg {...common}>
					<rect x="11" y="35" width="3.5" height="5" rx="1.5" fill="#78350F" />
					<rect x="33.5" y="35" width="3.5" height="5" rx="1.5" fill="#78350F" />
					<rect x="9" y="13" width="30" height="16" rx="5" fill="#EA580C" />
					<rect x="13" y="17" width="9" height="9" rx="2.5" fill="#FDBA74" />
					<rect x="26" y="17" width="9" height="9" rx="2.5" fill="#FDBA74" />
					<rect x="6" y="22" width="6" height="14" rx="3" fill="#C2410C" />
					<rect x="36" y="22" width="6" height="14" rx="3" fill="#C2410C" />
					<rect x="10" y="26" width="28" height="10" rx="3" fill="#F97316" />
					<path d="M12 31H36" stroke="#C2410C" strokeWidth="1.5" strokeLinecap="round" />
				</svg>
			);

		case 'renovation':
			// House frame with orange roof & wrench/hammer accent
			return (
				<svg {...common}>
					<path d="M9 22L24 9L39 22V39C39 40.1 38.1 41 37 41H11C9.9 41 9 40.1 9 39V22Z" fill="#FEF3C7" />
					<path d="M6 23L24 7.5L42 23" stroke="#EA580C" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
					<rect x="19" y="27" width="10" height="14" rx="2" fill="#0A58CA" />
					<circle cx="26.5" cy="34" r="1.2" fill="#F5B82E" />
					<rect x="12.5" y="27" width="4.5" height="5" rx="1" fill="#60A5FA" />
					<rect x="31" y="27" width="4.5" height="5" rx="1" fill="#60A5FA" />
					<circle cx="36" cy="14" r="5" fill="#F5B82E" />
					<path d="M34.2 14L35.5 15.3L38 12.6" stroke="#0B2140" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			);

		case 'electrical':
			// Bright amber lightning bolt in electric blue badge
			return (
				<svg {...common}>
					<circle cx="24" cy="24" r="18" fill="#DBEAFE" />
					<path d="M26.5 8L13 26.5H23.5L21 40L35 21.5H24.5L26.5 8Z" fill="#F59E0B" />
					<path d="M26.5 8L24.5 21.5H35L21 40L24.5 24.5H17L26.5 8Z" fill="#FBBF24" />
				</svg>
			);

		case 'plumbing':
			// Pipe elbow + water droplet + red valve
			return (
				<svg {...common}>
					<path d="M8 22H26C30.4 22 34 25.6 34 30V35H25V30C25 29.4 24.6 29 24 29H8V22Z" fill="#64748B" />
					<rect x="6" y="20" width="5" height="11" rx="2" fill="#334155" />
					<rect x="23" y="33" width="13" height="4.5" rx="2" fill="#334155" />
					<rect x="17" y="13" width="4" height="9" fill="#94A3B8" />
					<rect x="12" y="11" width="14" height="4" rx="2" fill="#EF4444" />
					<path d="M29.5 39C29.5 39 25 43.2 25 45.2C25 47 27 48 29.5 48C32 48 34 47 34 45.2C34 43.2 29.5 39 29.5 39Z" fill="#38BDF8" />
					<path d="M29.5 38.5C29.5 38.5 25.5 42 25.5 44C25.5 45.7 27.3 46.8 29.5 46.8C31.7 46.8 33.5 45.7 33.5 44C33.5 42 29.5 38.5 29.5 38.5Z" fill="#0EA5E9" />
				</svg>
			);

		case 'painting':
			// Yellow/blue paint roller (classic Urban Company / Flaticon look)
			return (
				<svg {...common}>
					<rect x="9" y="8" width="26" height="12" rx="4" fill="#F5B82E" />
					<rect x="9" y="15" width="26" height="5" rx="2" fill="#E09F18" />
					<path d="M35 14H39V22C39 23.7 37.7 25 36 25H24V29" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
					<rect x="20.5" y="28" width="7" height="13" rx="3.5" fill="#0A58CA" />
					<circle cx="24" cy="37.5" r="1.3" fill="#93C5FD" />
				</svg>
			);

		case 'architecture':
			// Blueprint roll + ruler triangle
			return (
				<svg {...common}>
					<rect x="8" y="10" width="32" height="28" rx="4" fill="#1D4ED8" />
					<path d="M14 16H34M14 22H34M14 28H26M20 16V32M28 16V24" stroke="#93C5FD" strokeWidth="1.6" strokeLinecap="round" />
					<path d="M20 39L39 20V39H20Z" fill="#F5B82E" />
					<path d="M28 35L35 28V35H28Z" fill="#1D4ED8" />
				</svg>
			);

		case 'hvac':
			// Split AC unit with cool blue breeze waves
			return (
				<svg {...common}>
					<rect x="6" y="11" width="36" height="17" rx="4" fill="#E2E8F0" />
					<rect x="6" y="11" width="36" height="6" rx="3" fill="#F8FAFC" />
					<rect x="10" y="22" width="28" height="3.5" rx="1.75" fill="#334155" />
					<circle cx="36.5" cy="16" r="1.8" fill="#10B981" />
					<path d="M14 31C14 33.5 12 35 12 37.5" stroke="#0EA5E9" strokeWidth="2.6" strokeLinecap="round" />
					<path d="M24 31C24 33.5 22 35 22 37.5" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
					<path d="M34 31C34 33.5 32 35 32 37.5" stroke="#0EA5E9" strokeWidth="2.6" strokeLinecap="round" />
				</svg>
			);

		case 'waterproofing':
			// Emerald & cobalt shield with water drop
			return (
				<svg {...common}>
					<path d="M24 7L39 13V24.5C39 33.5 32.5 39.5 24 42C15.5 39.5 9 33.5 9 24.5V13L24 7Z" fill="#0A58CA" />
					<path d="M24 7L39 13V24.5C39 33.5 32.5 39.5 24 42V7Z" fill="#1D4ED8" />
					<path d="M24 15.5C24 15.5 18 22.5 18 26.5C18 29.8 20.7 32.5 24 32.5C27.3 32.5 30 29.8 30 26.5C30 22.5 24 15.5 24 15.5Z" fill="#38BDF8" />
					<path d="M21.8 26.5C21.8 28 22.8 29.2 24 29.6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
				</svg>
			);

		case 'maintenance':
			// Crossed wrench & screwdriver (classic Flaticon repair icon)
			return (
				<svg {...common}>
					<path d="M13 35L31 17" stroke="#F97316" strokeWidth="5.5" strokeLinecap="round" />
					<path d="M29 15L35 9L39 13L33 19L29 15Z" fill="#334155" />
					<path d="M15 15L35 35" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
					<circle cx="13.5" cy="13.5" r="5.5" fill="#475569" />
					<circle cx="13.5" cy="13.5" r="2.2" fill="#F8FAFC" />
					<rect x="9" y="31" width="9" height="9" rx="3" transform="rotate(-45 9 31)" fill="#EA580C" />
				</svg>
			);

		case 'directory':
			// Verified office building with golden badge
			return (
				<svg {...common}>
					<rect x="9" y="10" width="24" height="30" rx="3" fill="#0A58CA" />
					<rect x="14" y="15" width="4.5" height="4.5" rx="1" fill="#BFDBFE" />
					<rect x="23" y="15" width="4.5" height="4.5" rx="1" fill="#BFDBFE" />
					<rect x="14" y="23" width="4.5" height="4.5" rx="1" fill="#BFDBFE" />
					<rect x="23" y="23" width="4.5" height="4.5" rx="1" fill="#BFDBFE" />
					<rect x="18" y="32" width="6" height="8" rx="1" fill="#0B2140" />
					<circle cx="34" cy="31" r="8" fill="#F5B82E" />
					<path d="M30.8 31L33 33.2L37.5 28.5" stroke="#0B2140" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			);

		case 'meta-ads':
			// Bold megaphone with sound waves
			return (
				<svg {...common}>
					<path d="M12 20L32 11V33L12 25V20Z" fill="#0A58CA" />
					<rect x="8" y="19" width="7" height="8" rx="2.5" fill="#0B2140" />
					<path d="M13 27L16.5 36.5C17 37.8 18.5 38.4 19.8 37.9C21 37.4 21.6 36 21.1 34.7L18.5 27.5" fill="#F5B82E" />
					<path d="M36 17C38 19 38 25 36 27" stroke="#F97316" strokeWidth="2.8" strokeLinecap="round" />
					<path d="M40 14C43 18 43 26 40 30" stroke="#F5B82E" strokeWidth="2.8" strokeLinecap="round" />
				</svg>
			);

		case 'google-ads':
			// Magnifying glass with rising target bar
			return (
				<svg {...common}>
					<circle cx="21" cy="21" r="12.5" fill="#DBEAFE" stroke="#0A58CA" strokeWidth="3.5" />
					<path d="M30.5 30.5L39.5 39.5" stroke="#0B2140" strokeWidth="4.8" strokeLinecap="round" />
					<rect x="15" y="21" width="3.2" height="6" rx="1" fill="#F5B82E" />
					<rect x="19.5" y="17.5" width="3.2" height="9.5" rx="1" fill="#10B981" />
					<rect x="24" y="14.5" width="3.2" height="12.5" rx="1" fill="#EF4444" />
				</svg>
			);

		case 'social-media':
			// Speech bubble with heart & share nodes
			return (
				<svg {...common}>
					<rect x="7" y="10" width="30" height="22" rx="7" fill="#EC4899" />
					<path d="M14 31L12 39L21 32" fill="#EC4899" />
					<path d="M22 25.5C22 25.5 16 21.5 16 17.8C16 15.8 17.6 14.5 19.3 14.5C20.5 14.5 21.5 15.2 22 16.2C22.5 15.2 23.5 14.5 24.7 14.5C26.4 14.5 28 15.8 28 17.8C28 21.5 22 25.5 22 25.5Z" fill="#FFFFFF" />
					<circle cx="37" cy="34" r="6" fill="#F5B82E" />
					<path d="M35 34H39M37 32V36" stroke="#0B2140" strokeWidth="2" strokeLinecap="round" />
				</svg>
			);

		case 'profile-optimization':
			// Map pin over local map card
			return (
				<svg {...common}>
					<rect x="7" y="19" width="34" height="21" rx="4" fill="#DCFCE7" />
					<path d="M7 29L41 25" stroke="#86EFAC" strokeWidth="3" />
					<path d="M18 19L22 40" stroke="#86EFAC" strokeWidth="3" />
					<path d="M24 7C18.5 7 14 11.5 14 17C14 24.5 24 34 24 34C24 34 34 24.5 34 17C34 11.5 29.5 7 24 7Z" fill="#EF4444" />
					<circle cx="24" cy="17" r="4.5" fill="#FFFFFF" />
				</svg>
			);

		case 'local-seo':
			// Rising growth chart with emerald bars & golden arrow
			return (
				<svg {...common}>
					<rect x="8" y="29" width="7" height="11" rx="2" fill="#93C5FD" />
					<rect x="19" y="23" width="7" height="17" rx="2" fill="#3B82F6" />
					<rect x="30" y="16" width="7" height="24" rx="2" fill="#0A58CA" />
					<path d="M9 22L20 15L27 18L39 8" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
					<path d="M33 8H39V14" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			);

		case 'website-development':
			// Browser window with colorful UI blocks
			return (
				<svg {...common}>
					<rect x="6" y="10" width="36" height="28" rx="5" fill="#E2E8F0" />
					<path d="M6 15C6 12.2 8.2 10 11 10H37C39.8 10 42 12.2 42 15V18H6V15Z" fill="#0B2140" />
					<circle cx="11.5" cy="14" r="1.5" fill="#EF4444" />
					<circle cx="16.5" cy="14" r="1.5" fill="#F5B82E" />
					<circle cx="21.5" cy="14" r="1.5" fill="#10B981" />
					<rect x="10" y="22" width="13" height="12" rx="2.5" fill="#0A58CA" />
					<rect x="26" y="22" width="12" height="5" rx="2" fill="#F5B82E" />
					<rect x="26" y="29.5" width="12" height="4.5" rx="2" fill="#94A3B8" />
				</svg>
			);

		case 'lead-generation':
			// Bullseye target with dart
			return (
				<svg {...common}>
					<circle cx="23" cy="25" r="15" fill="#EF4444" />
					<circle cx="23" cy="25" r="10" fill="#FFFFFF" />
					<circle cx="23" cy="25" r="5" fill="#EF4444" />
					<path d="M23 25L38 10" stroke="#0B2140" strokeWidth="3" strokeLinecap="round" />
					<path d="M34 9H39V14L34 9Z" fill="#F5B82E" />
				</svg>
			);

		case 'brand-presence':
			// Golden star award / crown ribbon
			return (
				<svg {...common}>
					<path d="M17 30L14 42L24 37.5L34 42L31 30" fill="#0A58CA" />
					<circle cx="24" cy="21" r="13" fill="#F5B82E" />
					<path d="M24 12.5L26.6 17.8L32.5 18.6L28.2 22.8L29.2 28.6L24 25.8L18.8 28.6L19.8 22.8L15.5 18.6L21.4 17.8L24 12.5Z" fill="#FFFFFF" />
				</svg>
			);
	}
}
