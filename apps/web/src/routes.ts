import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
	index('routes/home.tsx'),
 route('contractors', 'routes/contractors.tsx'),
 route('contractors/:id', 'routes/contractor.tsx'),
 route('quote', 'routes/inquiry.tsx', {id:'quote'}),
 route('register', 'routes/inquiry.tsx', {id:'register'}),
 route('marketing', 'routes/inquiry.tsx', {id:'marketing'}),
 route('login', 'routes/login.tsx'),
 route('admin', 'routes/admin.tsx'),
 route('llms.txt', 'routes/llms.txt.ts'),
 
	route('sitemap.xml', 'routes/sitemap.xml.ts'),
	route('robots.txt', 'routes/robots.txt.ts'),
	route('api/health', 'routes/api.health.ts'),
	route('api/*', 'routes/api.$.ts'),
] satisfies RouteConfig;
