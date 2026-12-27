export interface RequirementQuestion {
	id: string;
	question: string;
	options: string[];
}

export interface RequirementCategoryConfig {
	id: string;
	name: string;
	description: string;
	active: boolean;
	sortOrder: number;
	matchKeywords: string[];
	questions: RequirementQuestion[];
}

export interface RequirementFormsConfig {
	categories: RequirementCategoryConfig[];
}

export const REQUIREMENT_FORMS_CONTENT_KEY = 'requirement_forms';

export const DEFAULT_REQUIREMENT_FORMS: RequirementFormsConfig = {
	categories: [
		{
			id: 'interior-work',
			name: 'Interior Work',
			description: 'Home, office, modular kitchen, wardrobe & renovation interiors',
			active: true,
			sortOrder: 1,
			matchKeywords: ['interior', 'modular kitchen', 'renovation', 'wardrobe', 'decor'],
			questions: [
				{
					id: 'int-q1',
					question: 'What type of property is it?',
					options: ['Home', 'Office', 'Shop', 'Restaurant', 'Other'],
				},
				{
					id: 'int-q2',
					question: 'What interior service do you need?',
					options: ['Complete interior', 'Modular kitchen', 'Bedroom / Wardrobe', 'Living room', 'Renovation'],
				},
				{
					id: 'int-q3',
					question: 'What is the approximate size of your property?',
					options: [
						'Below 500 sq. ft.',
						'500–1,000 sq. ft.',
						'1,000–1,500 sq. ft.',
						'1,500–2,500 sq. ft.',
						'Above 2,500 sq. ft.',
					],
				},
				{
					id: 'int-q4',
					question: 'What is the current condition of your property?',
					options: ['New / Empty', 'Under construction', 'Already furnished', 'Needs renovation'],
				},
				{
					id: 'int-q5',
					question: 'When do you need this service?',
					options: ['Immediately', 'Within 1 week', 'Within 1 month', 'Within 3 months', 'Just exploring'],
				},
				{
					id: 'int-q6',
					question: 'What is your approximate budget?',
					options: ['Below ₹1 lakh', '₹1–3 lakh', '₹3–5 lakh', '₹5–10 lakh', 'Above ₹10 lakh'],
				},
				{
					id: 'int-q7',
					question: 'What is your preferred interior style?',
					options: ['Modern', 'Luxury', 'Minimalist', 'Traditional', 'Not sure'],
				},
			],
		},
		{
			id: 'aluminium-glass-work',
			name: 'Aluminium & Glass Work',
			description: 'Windows, glass doors, partitions, railings & facade glazing',
			active: true,
			sortOrder: 2,
			matchKeywords: ['aluminium', 'aluminum', 'glass', 'upvc', 'window', 'partition', 'facade'],
			questions: [
				{
					id: 'alu-q1',
					question: 'What type of property is it?',
					options: ['Home', 'Office', 'Shop', 'Commercial building', 'Other'],
				},
				{
					id: 'alu-q2',
					question: 'What service do you need?',
					options: ['Aluminium windows', 'Glass doors', 'Glass partitions', 'Glass railing', 'Glass facade'],
				},
				{
					id: 'alu-q3',
					question: 'What type of work do you need?',
					options: ['New installation', 'Replacement', 'Repair', 'Maintenance', 'Custom work'],
				},
				{
					id: 'alu-q4',
					question: 'Which material do you prefer?',
					options: ['Aluminium', 'Toughened glass', 'UPVC', 'Stainless steel', 'Not sure'],
				},
				{
					id: 'alu-q5',
					question: 'How much work is required?',
					options: ['1–2 windows/doors', '3–5 windows/doors', '6–10 windows/doors', 'Full building/office', 'Not sure'],
				},
				{
					id: 'alu-q6',
					question: 'When do you need this service?',
					options: ['Immediately', 'Within 1 week', 'Within 1 month', 'Within 3 months', 'Just exploring'],
				},
				{
					id: 'alu-q7',
					question: 'What is your approximate budget?',
					options: ['Below ₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000–₹1 lakh', 'Above ₹1 lakh'],
				},
			],
		},
		{
			id: 'fabrication-work',
			name: 'Fabrication Work',
			description: 'Main gates, safety grills, steel staircases, sheds & structures',
			active: true,
			sortOrder: 3,
			matchKeywords: ['fabrication', 'steel', 'gate', 'grill', 'staircase', 'shed', 'iron', 'welding'],
			questions: [
				{
					id: 'fab-q1',
					question: 'What type of property is it?',
					options: ['Home', 'Office', 'Shop', 'Factory', 'Commercial building'],
				},
				{
					id: 'fab-q2',
					question: 'What fabrication service do you need?',
					options: ['Main gate', 'Safety grills', 'Steel staircase', 'Shed fabrication', 'Steel structure'],
				},
				{
					id: 'fab-q3',
					question: 'Which material do you need?',
					options: ['Mild steel (MS)', 'Stainless steel (SS)', 'Iron', 'Aluminium', 'Not sure'],
				},
				{
					id: 'fab-q4',
					question: 'What type of work do you need?',
					options: ['New fabrication', 'Installation', 'Repair', 'Modification', 'Custom design'],
				},
				{
					id: 'fab-q5',
					question: 'Do you have a design or drawing?',
					options: ['Yes, ready design', 'No, need a design', "Need contractor's help"],
				},
				{
					id: 'fab-q6',
					question: 'When do you need this service?',
					options: ['Immediately', 'Within 1 week', 'Within 1 month', 'Within 3 months', 'Just exploring'],
				},
				{
					id: 'fab-q7',
					question: 'What is your approximate budget?',
					options: ['Below ₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000–₹1 lakh', 'Above ₹1 lakh'],
				},
			],
		},
		{
			id: 'carpentry-work',
			name: 'Carpentry Work',
			description: 'Modular kitchens, wardrobes, beds, TV units & custom woodwork',
			active: true,
			sortOrder: 4,
			matchKeywords: ['carpentry', 'carpenter', 'wood', 'wardrobe', 'furniture', 'kitchen', 'maintenance'],
			questions: [
				{
					id: 'car-q1',
					question: 'What type of property is it?',
					options: ['Home', 'Office', 'Shop', 'Restaurant', 'Other'],
				},
				{
					id: 'car-q2',
					question: 'What carpentry service do you need?',
					options: ['Modular kitchen', 'Wardrobe', 'Bed / Sofa', 'TV unit', 'Custom furniture'],
				},
				{
					id: 'car-q3',
					question: 'What type of work do you need?',
					options: ['New furniture', 'Custom furniture', 'Repair', 'Replacement', 'Installation'],
				},
				{
					id: 'car-q4',
					question: 'Which material do you prefer?',
					options: ['Plywood', 'MDF', 'Solid wood', 'Laminated board', 'Not sure'],
				},
				{
					id: 'car-q5',
					question: 'How much work is required?',
					options: ['1 item', '2–3 items', '4–5 items', 'Complete room', 'Complete property'],
				},
				{
					id: 'car-q6',
					question: 'When do you need this service?',
					options: ['Immediately', 'Within 1 week', 'Within 1 month', 'Within 3 months', 'Just exploring'],
				},
				{
					id: 'car-q7',
					question: 'What is your approximate budget?',
					options: ['Below ₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000–₹1 lakh', 'Above ₹1 lakh'],
				},
			],
		},
		{
			id: 'waterproofing-work',
			name: 'Waterproofing Work',
			description: 'Roof/terrace sealing, bathroom leakage, damp walls & basements',
			active: true,
			sortOrder: 5,
			matchKeywords: ['waterproofing', 'leakage', 'seepage', 'terrace', 'damp', 'grouting'],
			questions: [
				{
					id: 'wat-q1',
					question: 'What type of property is it?',
					options: ['Home', 'Apartment', 'Office', 'Commercial building', 'Factory'],
				},
				{
					id: 'wat-q2',
					question: 'Where do you need waterproofing?',
					options: ['Roof / Terrace', 'Bathroom', 'Balcony', 'Basement', 'Exterior wall'],
				},
				{
					id: 'wat-q3',
					question: 'What problem are you facing?',
					options: ['Water leakage', 'Wall seepage', 'Damp walls', 'Roof leakage', 'New waterproofing'],
				},
				{
					id: 'wat-q4',
					question: 'What is the approximate affected area?',
					options: [
						'Below 100 sq. ft.',
						'100–300 sq. ft.',
						'300–500 sq. ft.',
						'500–1,000 sq. ft.',
						'Above 1,000 sq. ft.',
					],
				},
				{
					id: 'wat-q5',
					question: 'What type of work do you need?',
					options: ['New waterproofing', 'Leakage repair', 'Complete treatment', 'Inspection and consultation'],
				},
				{
					id: 'wat-q6',
					question: 'When do you need this service?',
					options: ['Immediately', 'Within 1 week', 'Within 1 month', 'Within 3 months', 'Just exploring'],
				},
				{
					id: 'wat-q7',
					question: 'What is your approximate budget?',
					options: ['Below ₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', '₹50,000–₹1 lakh', 'Above ₹1 lakh'],
				},
			],
		},
	],
};

export function parseRequirementFormsConfig(rawBody?: string | null): RequirementFormsConfig {
	if (!rawBody || !rawBody.trim()) return DEFAULT_REQUIREMENT_FORMS;
	try {
		const parsed = JSON.parse(rawBody) as Partial<RequirementFormsConfig>;
		if (parsed && Array.isArray(parsed.categories) && parsed.categories.length > 0) {
			return {
				categories: parsed.categories
					.filter((c) => c && typeof c.name === 'string' && c.name.trim())
					.map((c, idx) => ({
						id: c.id || `cat-${idx + 1}`,
						name: c.name.trim(),
						description: typeof c.description === 'string' ? c.description : '',
						active: c.active !== false,
						sortOrder: typeof c.sortOrder === 'number' ? c.sortOrder : idx + 1,
						matchKeywords: Array.isArray(c.matchKeywords)
							? c.matchKeywords.filter((k): k is string => typeof k === 'string')
							: [c.name.toLowerCase()],
						questions: Array.isArray(c.questions)
							? c.questions
									.filter((q) => q && typeof q.question === 'string' && Array.isArray(q.options))
									.map((q, qIdx) => ({
										id: q.id || `q-${idx + 1}-${qIdx + 1}`,
										question: q.question.trim(),
										options: q.options
											.map((o) => String(o).trim())
											.filter(Boolean)
											.slice(0, 5),
									}))
							: [],
					}))
					.sort((a, b) => a.sortOrder - b.sortOrder),
			};
		}
	} catch {
		// fall back to default config
	}
	return DEFAULT_REQUIREMENT_FORMS;
}

export function validateIndianMobile(raw: string): { valid: boolean; cleaned: string; error?: string } {
	let digits = raw.replace(/\D/g, '');
	if (digits.length === 12 && digits.startsWith('91')) {
		digits = digits.slice(2);
	} else if (digits.length === 11 && digits.startsWith('0')) {
		digits = digits.slice(1);
	}
	if (!digits) {
		return { valid: false, cleaned: '', error: 'Please enter your 10-digit mobile number.' };
	}
	if (!/^[6-9]\d{9}$/.test(digits)) {
		return {
			valid: false,
			cleaned: digits,
			error: 'Enter a valid 10-digit Indian mobile number starting with 6–9.',
		};
	}
	return { valid: true, cleaned: digits };
}

export function validateIndianPincode(raw: string): { valid: boolean; cleaned: string; error?: string } {
	const digits = raw.replace(/\D/g, '');
	if (!digits) {
		return { valid: false, cleaned: '', error: 'Please enter your 6-digit PIN code.' };
	}
	if (!/^[1-9]\d{5}$/.test(digits)) {
		return {
			valid: false,
			cleaned: digits,
			error: 'Enter a valid 6-digit Indian PIN code (cannot start with 0).',
		};
	}
	return { valid: true, cleaned: digits };
}

const PIN_PREFIX_CITY_MAP: Record<string, string> = {
	'110': 'New Delhi',
	'121': 'Faridabad',
	'122': 'Gurugram',
	'141': 'Ludhiana',
	'144': 'Jalandhar',
	'160': 'Chandigarh',
	'201': 'Noida',
	'208': 'Kanpur',
	'226': 'Lucknow',
	'248': 'Dehradun',
	'302': 'Jaipur',
	'380': 'Ahmedabad',
	'390': 'Vadodara',
	'395': 'Surat',
	'400': 'Mumbai',
	'401': 'Thane',
	'411': 'Pune',
	'440': 'Nagpur',
	'452': 'Indore',
	'462': 'Bhopal',
	'500': 'Hyderabad',
	'530': 'Visakhapatnam',
	'560': 'Bengaluru',
	'600': 'Chennai',
	'641': 'Coimbatore',
	'682': 'Kochi',
	'700': 'Kolkata',
	'751': 'Bhubaneswar',
	'781': 'Guwahati',
	'800': 'Patna',
};

export function lookupCityFromPincode(pincode: string): string {
	const clean = pincode.replace(/\D/g, '');
	if (clean.length < 3) return '';
	return PIN_PREFIX_CITY_MAP[clean.slice(0, 3)] || '';
}

export interface LeadAnswerItem {
	questionId: string;
	question: string;
	answer: string;
}

export interface ContractorMatchResult<T = Record<string, unknown>> {
	contractor: T;
	score: number;
	reasons: string[];
	isExactPinMatch: boolean;
	isCategoryMatch: boolean;
	isAreaMatch: boolean;
	acceptsLeads: boolean;
	isPublished: boolean;
}

export function matchContractorsForLead<
	T extends {
		id: string;
		name?: string;
		location?: string;
		service_locations?: string;
		service_pincodes?: string;
		services_offered?: string;
		published?: boolean;
		verified?: boolean;
		accepts_leads?: boolean;
		expand?: { category?: { name?: string } };
	},
>(
	lead: {
		category?: string;
		pincode?: string;
		city?: string;
		locality?: string;
		location?: string;
	},
	contractors: T[],
	formConfig?: RequirementFormsConfig,
): ContractorMatchResult<T>[] {
	const leadCat = String(lead.category || '').trim().toLowerCase();
	const leadPin = String(lead.pincode || '').trim();
	const leadCity = String(lead.city || lead.location || '').trim().toLowerCase();
	const leadLocality = String(lead.locality || '').trim().toLowerCase();

	const matchedCatConfig = formConfig?.categories.find(
		(c) => c.name.toLowerCase() === leadCat || c.id.toLowerCase() === leadCat,
	);
	const keywords = [
		...(leadCat ? [leadCat] : []),
		...(matchedCatConfig?.matchKeywords || []).map((k) => k.toLowerCase()),
	];

	return contractors
		.map((c) => {
			let score = 0;
			const reasons: string[] = [];

			const cCat = String(c.expand?.category?.name || '').toLowerCase();
			const cServices = String(c.services_offered || '').toLowerCase();
			const cPins = String(c.service_pincodes || '');
			const cAreas = `${String(c.location || '')} ${String(c.service_locations || '')}`.toLowerCase();

			const isCategoryMatch =
				keywords.length > 0 &&
				keywords.some((kw) => cCat.includes(kw) || cServices.includes(kw) || kw.includes(cCat && cCat));

			if (isCategoryMatch) {
				score += 45;
				reasons.push('Category match');
			}

			const isExactPinMatch = Boolean(
				leadPin && (cPins.includes(leadPin) || String(c.service_locations || '').includes(leadPin) || String(c.location || '').includes(leadPin)),
			);
			if (isExactPinMatch) {
				score += 40;
				reasons.push(`PIN ${leadPin} match`);
			}

			const isAreaMatch = Boolean(
				(leadCity && cAreas.includes(leadCity)) || (leadLocality && cAreas.includes(leadLocality)),
			);
			if (isAreaMatch && !isExactPinMatch) {
				score += 20;
				reasons.push('Service area match');
			} else if (isAreaMatch) {
				score += 10;
			}

			const isPublished = c.published !== false;
			const acceptsLeads = c.accepts_leads !== false;

			if (isPublished) score += 10;
			else reasons.push('Unpublished');

			if (c.verified) {
				score += 5;
				reasons.push('Verified');
			}

			if (!acceptsLeads) {
				score -= 30;
				reasons.push('Leads paused');
			}

			return {
				contractor: c,
				score,
				reasons,
				isExactPinMatch,
				isCategoryMatch,
				isAreaMatch,
				acceptsLeads,
				isPublished,
			};
		})
		.sort((a, b) => b.score - a.score);
}
