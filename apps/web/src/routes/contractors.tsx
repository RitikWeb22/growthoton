import type { Route } from './+types/contractors';
import { seo } from '@/lib/seo';
import { ContractorDirectory } from '@/components/contractor-directory';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Find local contractors — Growthoton',description:'Search professionals by category and location. Browse published business profiles and project portfolios, and contact a specialist about your project.',jsonLd:{'@context':'https://schema.org','@type':'CollectionPage',name:'Local contractors'}});}
export default function Contractors(){return <main><ContractorDirectory/></main>;}
