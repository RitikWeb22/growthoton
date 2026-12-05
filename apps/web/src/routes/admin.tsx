import { redirect } from 'react-router';
import { requireAuth } from '@/lib/require-auth';
import { Workspace } from '@/components/admin/workspace';
import type { Route } from './+types/admin';
import { seo } from '@/lib/seo';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Private administration — Growthoton',description:'Manage contractors, categories, inquiries and website content.',noindex:true});}
export function clientLoader(){const user=requireAuth();if(user.role!=='admin')throw redirect('/login');return {user};}
clientLoader.hydrate=true as const;
export function HydrateFallback(){return <main className="section">Verifying administrator access…</main>;}
export default function Admin(){return <Workspace/>;}
