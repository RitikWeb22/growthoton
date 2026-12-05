import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
export function SiteHeader(){return <><header className="site-header"><Link className="brand" to="/">Growthoton<span>®</span></Link><nav aria-label="Main navigation"><Link to="/contractors">Find a professional</Link><Link to="/marketing">Grow your business <ArrowUpRight size={14}/></Link><Link className="outline-button" to="/register">Join as a professional <ArrowUpRight size={16}/></Link></nav></header></>;}
