export interface HomepageStatConfig {
	target: number;
	suffix: string;
	label: string;
}

export interface HomepageReviewConfig {
	id: string;
	quote: string;
	name: string;
	role: string;
	tag: string;
}

export interface HomepageConfig {
	maxContractors: number;
	featuredContractorIds: string[];
	showPortfolioGallery: boolean;
	maxWorkPhotos: number;
	maxPhotosPerContractor: number;
	trustStats: HomepageStatConfig[];
	reviews: HomepageReviewConfig[];
}

export const HOMEPAGE_CONFIG_CONTENT_KEY = 'homepage_config';

export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
	maxContractors: 4,
	featuredContractorIds: [],
	showPortfolioGallery: true,
	maxWorkPhotos: 8,
	maxPhotosPerContractor: 3,
	trustStats: [
		{ target: 1200, suffix: '+', label: 'Happy customers matched' },
		{ target: 150, suffix: '+', label: 'Contractors served' },
		{ target: 12, suffix: '+', label: 'Cities covered' },
		{ target: 98, suffix: '%', label: 'Direct response rate' },
	],
	reviews: [
		{
			id: 'rev-1',
			quote: 'We submitted our interior and wardrobe requirements with our PIN code and got connected with two verified studios the same day.',
			name: 'Rohan Mehta',
			role: 'Homeowner · South Delhi',
			tag: 'Interior Work',
		},
		{
			id: 'rev-2',
			quote: 'The structured project brief saves hours. Instead of cold inquiries, we receive property size, material preference, and photos upfront.',
			name: 'Ananya Verma',
			role: 'Interior Contractor · Gurugram',
			tag: 'Verified Partner',
		},
		{
			id: 'rev-3',
			quote: 'Finding a reliable waterproofing specialist for our terrace used to take weeks. The guided form matched us within hours.',
			name: 'Vikram Kulkarni',
			role: 'Property Owner · Pune',
			tag: 'Waterproofing',
		},
	],
};

export function parseHomepageConfig(rawBody?: string | null): HomepageConfig {
	if (!rawBody || !rawBody.trim()) return DEFAULT_HOMEPAGE_CONFIG;
	try {
		const parsed = JSON.parse(rawBody) as Partial<HomepageConfig>;
		return {
			maxContractors:
				typeof parsed.maxContractors === 'number' && parsed.maxContractors >= 1
					? Math.min(12, Math.round(parsed.maxContractors))
					: DEFAULT_HOMEPAGE_CONFIG.maxContractors,
			featuredContractorIds: Array.isArray(parsed.featuredContractorIds)
				? parsed.featuredContractorIds.filter((id): id is string => typeof id === 'string' && Boolean(id))
				: [],
			showPortfolioGallery: parsed.showPortfolioGallery !== false,
			maxWorkPhotos:
				typeof parsed.maxWorkPhotos === 'number' && parsed.maxWorkPhotos >= 0
					? Math.min(24, Math.round(parsed.maxWorkPhotos))
					: DEFAULT_HOMEPAGE_CONFIG.maxWorkPhotos,
			maxPhotosPerContractor:
				typeof parsed.maxPhotosPerContractor === 'number' && parsed.maxPhotosPerContractor >= 1
					? Math.min(8, Math.round(parsed.maxPhotosPerContractor))
					: DEFAULT_HOMEPAGE_CONFIG.maxPhotosPerContractor,
			trustStats:
				Array.isArray(parsed.trustStats) && parsed.trustStats.length > 0
					? parsed.trustStats.slice(0, 4).map((s, idx) => ({
							target:
								typeof s.target === 'number' && Number.isFinite(s.target) && s.target >= 0
									? Math.round(s.target)
									: DEFAULT_HOMEPAGE_CONFIG.trustStats[idx]?.target ?? 0,
							suffix: typeof s.suffix === 'string' ? s.suffix : '',
							label: typeof s.label === 'string' && s.label.trim() ? s.label.trim() : `Metric ${idx + 1}`,
						}))
					: DEFAULT_HOMEPAGE_CONFIG.trustStats,
			reviews:
				Array.isArray(parsed.reviews) && parsed.reviews.length > 0
					? parsed.reviews
							.filter((r) => r && typeof r.quote === 'string' && typeof r.name === 'string')
							.map((r, idx) => ({
								id: r.id || `rev-${idx + 1}`,
								quote: r.quote.trim(),
								name: r.name.trim(),
								role: typeof r.role === 'string' ? r.role.trim() : '',
								tag: typeof r.tag === 'string' ? r.tag.trim() : 'Customer',
							}))
					: DEFAULT_HOMEPAGE_CONFIG.reviews,
		};
	} catch {
		return DEFAULT_HOMEPAGE_CONFIG;
	}
}
