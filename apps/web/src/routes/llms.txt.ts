import type { Route } from './+types/llms.txt';
import { siteOrigin } from '@/lib/site-origin.server';
export function loader({request}:Route.LoaderArgs){const origin=siteOrigin(request);return new Response(`# Growthoton\n\n> A local contractor directory and project inquiry platform.\n\n## Pages\n- [Contractors](${origin}/contractors): Search services, locations and published portfolios.\n- [Project inquiries](${origin}/quote): Submit project requirements.\n- [Digital marketing](${origin}/marketing): Inquire about marketing support.\n`,{headers:{'Content-Type':'text/plain; charset=utf-8'}});}
