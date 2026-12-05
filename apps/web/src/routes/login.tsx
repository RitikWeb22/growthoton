import type { Route } from './+types/login';
import { seo } from '@/lib/seo';
import { LoginForm } from '@/components/admin/login-form';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Admin sign in — Growthoton',description:'Secure sign in for the Growthoton administration workspace.',noindex:true});}
export default function Login(){return <main><LoginForm/></main>;}
