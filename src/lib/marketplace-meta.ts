import {
	Building2,
	Compass,
	Droplets,
	Globe,
	Hammer,
	HardHat,
	Layers,
	MailCheck,
	MapPin,
	Megaphone,
	Paintbrush,
	Search,
	Share2,
	Shield,
	Sofa,
	Sparkles,
	Target,
	TrendingUp,
	Wind,
	Wrench,
	Zap,
	type LucideIcon,
} from 'lucide-react';

export interface CategoryMeta {
	displayName: string;
	iconName: string;
	description: string;
	image: string;
}

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
	HardHat,
	Building2,
	Sofa,
	Hammer,
	Zap,
	Droplets,
	Paintbrush,
	Compass,
	Wind,
	Shield,
	Wrench,
	Layers,
};

const CATEGORY_DEFAULTS: Record<string, CategoryMeta> = {
	construction: {
		displayName: 'Construction & Civil Contractors',
		iconName: 'HardHat',
		description: 'Turnkey civil construction, structural framing, foundations, and commercial builds.',
		image: '/images/hero-contractors.jpg',
	},
	'interior design': {
		displayName: 'Interior Design',
		iconName: 'Sofa',
		description: 'Space planning, residential & office interiors, modular kitchens, and custom finishes.',
		image: '/images/how-it-works.jpg',
	},
	renovation: {
		displayName: 'Home Renovation',
		iconName: 'Hammer',
		description: 'Complete remodeling, kitchen and bathroom upgrades, and structural extensions.',
		image: '/images/for-professionals.jpg',
	},
	electrical: {
		displayName: 'Electrical Services',
		iconName: 'Zap',
		description: 'Full rewiring, distribution panels, lighting design, and safety inspections.',
		image: '/images/hero-contractors.jpg',
	},
	plumbing: {
		displayName: 'Plumbing Services',
		iconName: 'Droplets',
		description: 'Pipework, sanitary fittings, leak detection, and drainage installations.',
		image: '/images/how-it-works.jpg',
	},
	painting: {
		displayName: 'Painting Services',
		iconName: 'Paintbrush',
		description: 'Interior and exterior painting, textured walls, wood polish, and weather coats.',
		image: '/images/for-professionals.jpg',
	},
	architecture: {
		displayName: 'Architecture',
		iconName: 'Compass',
		description: 'Architectural blueprints, 3D elevation modeling, and municipal plan approvals.',
		image: '/images/hero-contractors.jpg',
	},
	hvac: {
		displayName: 'AC & HVAC Services',
		iconName: 'Wind',
		description: 'Split & central AC installation, ducting, ventilation, and seasonal servicing.',
		image: '/images/how-it-works.jpg',
	},
	waterproofing: {
		displayName: 'Waterproofing',
		iconName: 'Shield',
		description: 'Terrace sealing, basement tanking, bathroom grouting, and damp-proofing.',
		image: '/images/for-professionals.jpg',
	},
	'home maintenance': {
		displayName: 'Home Maintenance',
		iconName: 'Wrench',
		description: 'Carpentry, general repairs, fixture servicing, and ongoing property upkeep.',
		image: '/images/how-it-works.jpg',
	},
};

export function getCategoryMeta(name: string, dbDescription?: string, dbIcon?: string): CategoryMeta {
	const key = name.trim().toLowerCase();
	const matched =
		CATEGORY_DEFAULTS[key] ||
		Object.entries(CATEGORY_DEFAULTS).find(([k]) => key.includes(k) || k.includes(key))?.[1];

	return {
		displayName: matched?.displayName || name,
		iconName: dbIcon || matched?.iconName || 'Layers',
		description: dbDescription || matched?.description || 'Verified local specialists ready for your project.',
		image: matched?.image || '/images/hero-contractors.png',
	};
}

export function getCategoryIcon(iconName?: string): LucideIcon {
	if (iconName && CATEGORY_ICON_MAP[iconName]) {
		return CATEGORY_ICON_MAP[iconName];
	}
	return Layers;
}

export interface MarketingServiceItem {
	id: string;
	title: string;
	description: string;
	outcome: string;
	icon: LucideIcon;
}

export const MARKETING_SERVICES: MarketingServiceItem[] = [
	{
		id: 'meta-ads',
		title: 'Meta Ads Management',
		description: 'Targeted Facebook & Instagram campaigns showcasing your completed projects to local homeowners.',
		outcome: 'Consistent local inquiries',
		icon: Megaphone,
	},
	{
		id: 'google-ads',
		title: 'Google Ads Management',
		description: 'High-intent search campaigns capturing customers actively looking for contractors in your city.',
		outcome: 'Capture ready-to-hire demand',
		icon: Search,
	},
	{
		id: 'social-media',
		title: 'Social Media Management',
		description: 'Structured project reels, before-and-after showcases, and regular posting that builds credibility.',
		outcome: 'Stronger brand authority',
		icon: Share2,
	},
	{
		id: 'profile-optimization',
		title: 'Business Profile Optimization',
		description: 'Complete Google Business Profile & directory optimization to rank higher in local map results.',
		outcome: 'Higher map pack visibility',
		icon: MapPin,
	},
	{
		id: 'local-seo',
		title: 'Local SEO',
		description: 'Service-area landing pages, technical SEO, and local citations built for long-term organic traffic.',
		outcome: 'Sustainable organic leads',
		icon: TrendingUp,
	},
	{
		id: 'website-development',
		title: 'Website Development',
		description: 'Fast, mobile-first contractor websites designed to convert visitors into phone calls and quote requests.',
		outcome: 'Higher visitor conversion',
		icon: Globe,
	},
	{
		id: 'lead-generation',
		title: 'Lead Generation',
		description: 'Full-funnel landing pages, WhatsApp workflows, and qualified inquiry routing tailored to your trade.',
		outcome: 'Qualified project pipelines',
		icon: Target,
	},
	{
		id: 'brand-presence',
		title: 'Online Brand Presence Management',
		description: 'Unified messaging, portfolio curation, and reputation management across search and social channels.',
		outcome: 'Trusted market positioning',
		icon: Sparkles,
	},
];

export const MARKETING_BUDGET_TIERS = [
	'Under ₹15,000 / month',
	'₹15,000 – ₹40,000 / month',
	'₹40,000 – ₹1,00,000 / month',
	'₹1,00,000+ / month',
	'Not sure yet — advise me',
];

export const LEAD_STATUSES = ['New', 'Contacted', 'Assigned', 'In Progress', 'Converted', 'Lost'] as const;
export const MARKETING_STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Lost'] as const;
export const REGISTRATION_STATUSES = ['New', 'Reviewed', 'Approved'] as const;

export function getWhatsAppUrl(phone?: string, message?: string): string | null {
	if (!phone) return null;
	const digits = phone.replace(/[^\d]/g, '');
	if (!digits) return null;
	const text = message ? `?text=${encodeURIComponent(message)}` : '';
	return `https://wa.me/${digits}${text}`;
}

export function getTelUrl(phone?: string): string | null {
	if (!phone) return null;
	const cleaned = phone.replace(/[^+\d]/g, '');
	return cleaned ? `tel:${cleaned}` : null;
}

export function slugify(text: string): string {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '');
}

export function getMediaUrl(pathOrFile?: string | null): string | null {
	if (!pathOrFile) return null;
	const s3Match = pathOrFile.match(/^https?:\/\/[^/]*s3[^/]*\/(?:[^/]+\/)?(uploads\/.+)$/i);
	if (s3Match) {
		return `/api/media/${s3Match[1]}`;
	}
	if (pathOrFile.startsWith('/') || pathOrFile.startsWith('http://') || pathOrFile.startsWith('https://')) {
		return pathOrFile;
	}
	return `/uploads/${pathOrFile}`;
}

export const DEFAULT_SITE_CONFIG = {
	title: 'Find the Right Professionals for Every Project.',
	body: 'Discover trusted local contractors and service professionals for your home, business, and everyday needs.',
	phone: '+91 98110 12345',
	whatsapp: '+919811012345',
	email: 'hello@growthoton.com',
	address: 'New Delhi, India',
	instagram: 'https://instagram.com',
	twitter: 'https://x.com',
	linkedin: 'https://linkedin.com',
	facebook: 'https://facebook.com',
};
