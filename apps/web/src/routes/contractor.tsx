import type { Route } from './+types/contractor';
import { seo } from '@/lib/seo';
import { ContractorProfile } from '@/components/contractor-profile';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Professional profile & portfolio — Growthoton',description:'Explore this professional’s services and project portfolio. Send a private inquiry to discuss your requirements, location and next steps.'});}
export default function Contractor(){return <main><ContractorProfile/></main>;}
