import crypto from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { ensureSchema, query } from '@/lib/db';
import { DEFAULT_SITE_CONFIG } from '@/lib/marketplace-meta';
import { DEFAULT_REQUIREMENT_FORMS, REQUIREMENT_FORMS_CONTENT_KEY } from '@/lib/requirement-forms';

declare global {
	// eslint-disable-next-line no-var
	var pgSeedPromise: Promise<void> | undefined;
}

const INITIAL_CATEGORIES = [
	{
		name: 'Construction & Civil Contractors',
		icon: 'HardHat',
		description: 'Turnkey civil construction, structural framing, foundations, and commercial builds.',
		sort_order: 1,
		visible: true,
	},
	{
		name: 'Interior Design',
		icon: 'Sofa',
		description: 'Space planning, residential & office interiors, modular kitchens, and custom finishes.',
		sort_order: 2,
		visible: true,
	},
	{
		name: 'Home Renovation',
		icon: 'Hammer',
		description: 'Complete remodeling, kitchen and bathroom upgrades, and structural extensions.',
		sort_order: 3,
		visible: true,
	},
	{
		name: 'Electrical Services',
		icon: 'Zap',
		description: 'Full rewiring, distribution panels, lighting design, and safety inspections.',
		sort_order: 4,
		visible: true,
	},
	{
		name: 'Plumbing Services',
		icon: 'Droplets',
		description: 'Pipework, sanitary fittings, leak detection, and drainage installations.',
		sort_order: 5,
		visible: true,
	},
	{
		name: 'Painting Services',
		icon: 'Paintbrush',
		description: 'Interior and exterior painting, textured walls, wood polish, and weather coats.',
		sort_order: 6,
		visible: true,
	},
	{
		name: 'Architecture',
		icon: 'Compass',
		description: 'Architectural blueprints, 3D elevation modeling, and municipal plan approvals.',
		sort_order: 7,
		visible: true,
	},
	{
		name: 'AC & HVAC Services',
		icon: 'Wind',
		description: 'Split & central AC installation, ducting, ventilation, and seasonal servicing.',
		sort_order: 8,
		visible: true,
	},
	{
		name: 'Waterproofing',
		icon: 'Shield',
		description: 'Terrace sealing, basement tanking, bathroom grouting, and damp-proofing.',
		sort_order: 9,
		visible: true,
	},
	{
		name: 'Home Maintenance',
		icon: 'Wrench',
		description: 'Carpentry, general repairs, fixture servicing, and ongoing property upkeep.',
		sort_order: 10,
		visible: true,
	},
];

export const INITIAL_CONTRACTORS = [
	{
		name: 'Apex Civil & Structural Works',
		slug: 'apex-civil-structural-works',
		categoryName: 'Construction & Civil Contractors',
		location: 'Delhi NCR',
		service_locations: 'South Delhi, Gurugram, Noida, Faridabad',
		description:
			'Turnkey residential and commercial civil construction team with 14+ years delivering RCC structures, foundations, and full plot developments on fixed timelines.',
		services_offered: 'Turnkey Construction, RCC Framing, Structural Masonry, Commercial Builds',
		phone: '+91 98110 44210',
		whatsapp: '+919811044210',
		email: 'projects@apexcivilworks.in',
		website: 'https://apexcivilworks.in',
		cover_image: '/images/hero-contractors.jpg',
		portfolio: ['/images/hero-contractors.jpg', '/images/for-professionals.jpg'],
		verified: true,
		featured: true,
		published: true,
	},
	{
		name: 'Studio Verve Interiors',
		slug: 'studio-verve-interiors',
		categoryName: 'Interior Design',
		location: 'Mumbai',
		service_locations: 'Bandra, Powai, Lower Parel, Thane, Navi Mumbai',
		description:
			'Full-service residential and boutique office interior studio specializing in modular kitchens, bespoke joinery, lighting layouts, and end-to-end site execution.',
		services_offered: 'Modular Kitchens, Full Home Interiors, 3D Space Planning, Custom Wardrobes',
		phone: '+91 98201 77340',
		whatsapp: '+919820177340',
		email: 'hello@studioverve.in',
		website: 'https://studioverve.in',
		cover_image: '/images/living-room.jpg',
		portfolio: ['/images/living-room.jpg', '/images/how-it-works.jpg'],
		verified: true,
		featured: true,
		published: true,
	},
	{
		name: 'Craftline Home Remodeling',
		slug: 'craftline-home-remodeling',
		categoryName: 'Home Renovation',
		location: 'Bengaluru',
		service_locations: 'Indiranagar, Whitefield, Koramangala, HSR Layout, Jayanagar',
		description:
			'Dedicated home renovation specialists handling complete apartment makeovers, kitchen and bathroom remodeling, flooring upgrades, and structural wall modifications.',
		services_offered: 'Apartment Makeovers, Bathroom Remodeling, Kitchen Upgrades, Flooring & Tiling',
		phone: '+91 99002 61820',
		whatsapp: '+919900261820',
		email: 'quotes@craftlineremodels.in',
		website: 'https://craftlineremodels.in',
		cover_image: '/images/for-professionals.jpg',
		portfolio: ['/images/for-professionals.jpg', '/images/living-room.jpg'],
		verified: true,
		featured: true,
		published: true,
	},
	{
		name: 'VoltGrid Electrical & Automation',
		slug: 'voltgrid-electrical-automation',
		categoryName: 'Electrical Services',
		location: 'Pune',
		service_locations: 'Kothrud, Baner, Wakad, Viman Nagar, Koregaon Park',
		description:
			'Licensed electrical contractors for full residential rewiring, DB panel upgrades, smart lighting installations, earthing, and commercial load inspections.',
		services_offered: 'Full Home Rewiring, DB Panels, Smart Lighting, Safety Audits',
		phone: '+91 97654 22190',
		whatsapp: '+919765422190',
		email: 'service@voltgridelectrical.in',
		website: 'https://voltgridelectrical.in',
		cover_image: '/images/hero-contractors.jpg',
		portfolio: ['/images/hero-contractors.jpg'],
		verified: true,
		featured: false,
		published: true,
	},
	{
		name: 'FlowRight Plumbing & Sanitary',
		slug: 'flowright-plumbing-sanitary',
		categoryName: 'Plumbing Services',
		location: 'Hyderabad',
		service_locations: 'Gachibowli, Jubilee Hills, Madhapur, Banjara Hills, Kondapur',
		description:
			'Experienced plumbing contractors for concealed CPVC/UPVC piping, luxury bathroom fittings, pressure pump setups, solar water lines, and thermal leak detection.',
		services_offered: 'Concealed Piping, Bathroom Fittings, Leak Detection, Pressure Pumps',
		phone: '+91 98480 51930',
		whatsapp: '+919848051930',
		email: 'support@flowrightplumbing.in',
		website: '',
		cover_image: '/images/how-it-works.jpg',
		portfolio: ['/images/how-it-works.jpg'],
		verified: true,
		featured: false,
		published: true,
	},
	{
		name: 'ChromaCoat Painting & Finishes',
		slug: 'chromacoat-painting-finishes',
		categoryName: 'Painting Services',
		location: 'Delhi NCR',
		service_locations: 'Gurugram, Noida, Saket, Dwarka, Greater Kailash',
		description:
			'Dust-free mechanized interior and exterior painting crew offering emulsion coats, Venetian textures, PU wood polish, and weatherproof facade coatings.',
		services_offered: 'Interior Emulsion, Exterior Weather Coat, Textured Walls, PU Wood Polish',
		phone: '+91 98104 88512',
		whatsapp: '+919810488512',
		email: 'book@chromacoat.in',
		website: 'https://chromacoat.in',
		cover_image: '/images/living-room.jpg',
		portfolio: ['/images/living-room.jpg'],
		verified: true,
		featured: false,
		published: true,
	},
	{
		name: 'Axisline Architecture Studio',
		slug: 'axisline-architecture-studio',
		categoryName: 'Architecture',
		location: 'Bengaluru',
		service_locations: 'Bengaluru, Mysuru, Tumakuru',
		description:
			'Registered architects delivering modern residential blueprints, Vastu-aligned floor plans, 3D elevation modeling, and municipal sanction drawings.',
		services_offered: 'Floor Plans, 3D Elevations, Municipal Approvals, Site Supervision',
		phone: '+91 98451 30944',
		whatsapp: '+919845130944',
		email: 'studio@axislinearch.in',
		website: 'https://axislinearch.in',
		cover_image: '/images/how-it-works.jpg',
		portfolio: ['/images/how-it-works.jpg', '/images/hero-contractors.jpg'],
		verified: true,
		featured: true,
		published: true,
	},
	{
		name: 'BreezeTech HVAC & Cooling',
		slug: 'breezetech-hvac-cooling',
		categoryName: 'AC & HVAC Services',
		location: 'Mumbai',
		service_locations: 'Andheri, Borivali, Dadar, Malad, Chembur',
		description:
			'VRF, ductable, and split AC installation specialists for homes, clinics, and commercial offices, backed by preventive AMC servicing and airflow balancing.',
		services_offered: 'VRF & Ductable AC, Split AC Installation, Ducting Design, Annual Servicing',
		phone: '+91 98212 66408',
		whatsapp: '+919821266408',
		email: 'care@breezetechhvac.in',
		website: '',
		cover_image: '/images/for-professionals.jpg',
		portfolio: ['/images/for-professionals.jpg'],
		verified: true,
		featured: false,
		published: true,
	},
	{
		name: 'ShieldSeal Waterproofing Co.',
		slug: 'shieldseal-waterproofing-co',
		categoryName: 'Waterproofing',
		location: 'Pune',
		service_locations: 'Pune, Pimpri-Chinchwad, Lonavala, Hinjewadi',
		description:
			'Specialized terrace, basement, and sunken-slab waterproofing contractors using crystalline coatings, PU injection grouting, and heat-reflective roof membranes.',
		services_offered: 'Terrace Waterproofing, Basement Tanking, Injection Grouting, Damp Proofing',
		phone: '+91 98230 91455',
		whatsapp: '+919823091455',
		email: 'inspect@shieldseal.in',
		website: 'https://shieldseal.in',
		cover_image: '/images/hero-contractors.jpg',
		portfolio: ['/images/hero-contractors.jpg'],
		verified: true,
		featured: false,
		published: true,
	},
	{
		name: 'HandyCraft Property Maintenance',
		slug: 'handycraft-property-maintenance',
		categoryName: 'Home Maintenance',
		location: 'Jaipur',
		service_locations: 'Malviya Nagar, Vaishali Nagar, Mansarovar, C-Scheme',
		description:
			'Reliable multi-skill maintenance crew for custom carpentry, door and lock repairs, modular hinge servicing, minor masonry, and scheduled home upkeep.',
		services_offered: 'Carpentry Repairs, Door & Hardware, Fixture Servicing, Property Upkeep',
		phone: '+91 98290 73114',
		whatsapp: '+919829073114',
		email: 'help@handycraftjaipur.in',
		website: '',
		cover_image: '/images/for-professionals.jpg',
		portfolio: ['/images/for-professionals.jpg'],
		verified: false,
		featured: false,
		published: true,
	},
];

async function runSeed(): Promise<void> {
	await ensureSchema();

	// 1. Seed initial admin into Better Auth's "user" + "account" tables
	const adminEmail = (process.env.ADMIN_EMAIL || 'ritikweb30@gmail.com').toLowerCase().trim();
	const adminPassword = process.env.ADMIN_PASSWORD || 'ritik123';

	const existingAdmin = await query<{ id: string }>('SELECT id FROM "user" WHERE lower(email) = $1 LIMIT 1', [
		adminEmail,
	]);
	if (existingAdmin.rowCount === 0) {
		const userId = crypto.randomUUID();
		const accountId = crypto.randomUUID();
		const hashed = await hashPassword(adminPassword);

		await query(
			`INSERT INTO "user" ("id", "name", "email", "emailVerified", "role", "createdAt", "updatedAt")
			 VALUES ($1, $2, $3, TRUE, 'admin', NOW(), NOW())
			 ON CONFLICT ("email") DO NOTHING`,
			[userId, 'Ritik (Admin)', adminEmail],
		);

		await query(
			`INSERT INTO "account" ("id", "accountId", "providerId", "userId", "password", "createdAt", "updatedAt")
			 VALUES ($1, $2, 'credential', $3, $4, NOW(), NOW())`,
			[accountId, userId, userId, hashed],
		);
	}

	// 2. Seed Categories
	const catCount = await query<{ count: string }>('SELECT COUNT(*)::text AS count FROM categories');
	if (Number(catCount.rows[0]?.count || 0) === 0) {
		for (const cat of INITIAL_CATEGORIES) {
			await query(
				`INSERT INTO categories (id, name, icon, description, sort_order, visible)
				 VALUES ($1, $2, $3, $4, $5, $6)`,
				[crypto.randomUUID(), cat.name, cat.icon, cat.description, cat.sort_order, cat.visible],
			);
		}
	}

	// 3. Seed Contractors
	const conCount = await query<{ count: string }>('SELECT COUNT(*)::text AS count FROM contractors');
	if (Number(conCount.rows[0]?.count || 0) === 0) {
		const catsRes = await query<{ id: string; name: string }>('SELECT id, name FROM categories');
		const catByName = new Map(catsRes.rows.map((c) => [c.name.trim().toLowerCase(), c.id]));

		for (const c of INITIAL_CONTRACTORS) {
			const categoryId = catByName.get(c.categoryName.trim().toLowerCase()) || null;
			await query(
				`INSERT INTO contractors (
					id, name, slug, category_id, location, service_locations, description,
					services_offered, phone, whatsapp, email, website, cover_image, portfolio,
					verified, featured, published
				) VALUES (
					$1, $2, $3, $4, $5, $6, $7,
					$8, $9, $10, $11, $12, $13, $14::jsonb,
					$15, $16, $17
				) ON CONFLICT (slug) DO NOTHING`,
				[
					crypto.randomUUID(),
					c.name,
					c.slug,
					categoryId,
					c.location,
					c.service_locations,
					c.description,
					c.services_offered,
					c.phone,
					c.whatsapp,
					c.email,
					c.website,
					c.cover_image,
					JSON.stringify(c.portfolio),
					c.verified,
					c.featured,
					c.published,
				],
			);
		}
	}

	// 4. Seed Content
	const contentCount = await query<{ count: string }>('SELECT COUNT(*)::text AS count FROM content');
	if (Number(contentCount.rows[0]?.count || 0) === 0) {
		await query(
			`INSERT INTO content (id, key, title, body) VALUES ($1, 'home', $2, $3) ON CONFLICT (key) DO NOTHING`,
			[crypto.randomUUID(), DEFAULT_SITE_CONFIG.title, DEFAULT_SITE_CONFIG.body],
		);
		await query(
			`INSERT INTO content (id, key, title, phone, whatsapp, email, address, instagram, twitter, linkedin, facebook)
			 VALUES ($1, 'settings', 'Site Settings', $2, $3, $4, $5, $6, $7, $8, $9)
			 ON CONFLICT (key) DO NOTHING`,
			[
				crypto.randomUUID(),
				DEFAULT_SITE_CONFIG.phone,
				DEFAULT_SITE_CONFIG.whatsapp,
				DEFAULT_SITE_CONFIG.email,
				DEFAULT_SITE_CONFIG.address,
				DEFAULT_SITE_CONFIG.instagram,
				DEFAULT_SITE_CONFIG.twitter,
				DEFAULT_SITE_CONFIG.linkedin,
				DEFAULT_SITE_CONFIG.facebook,
			],
		);
	}

	// 5. Seed Requirement Forms Config (idempotent)
	await query(
		`INSERT INTO content (id, key, title, body)
		 VALUES ($1, $2, 'Customer Requirement Forms', $3)
		 ON CONFLICT (key) DO NOTHING`,
		[
			crypto.randomUUID(),
			REQUIREMENT_FORMS_CONTENT_KEY,
			JSON.stringify(DEFAULT_REQUIREMENT_FORMS),
		],
	);
}

export async function ensureDatabaseSeeded(): Promise<void> {
	if (!globalThis.pgSeedPromise) {
		globalThis.pgSeedPromise = runSeed().catch((err) => {
			globalThis.pgSeedPromise = undefined;
			throw err;
		});
	}
	return globalThis.pgSeedPromise;
}
