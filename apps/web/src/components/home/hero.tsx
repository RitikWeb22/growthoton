import { Form, Link } from 'react-router';
import { ArrowRight, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';

const HERO_IMG =
	'https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/d1363b5b-594a-4bef-b197-cf7173e3c7f6.png';
const HERO_SRCSET =
	'https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/d1363b5b-594a-4bef-b197-cf7173e3c7f6.png?width=375 375w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/d1363b5b-594a-4bef-b197-cf7173e3c7f6.png?width=768 768w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/d1363b5b-594a-4bef-b197-cf7173e3c7f6.png?width=1024 1024w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/d1363b5b-594a-4bef-b197-cf7173e3c7f6.png 1344w';

export function Hero() {
	const categories = usePocketbaseRecords('categories', { sort: 'name' });
	const content = usePocketbaseRecords('content');
	const copy = content.records[0];

	return (
		<section className="hero hero-modern">
			<div className="hero-copy">
				<div className="eyebrow">LOCAL EXPERTISE. REAL POSSIBILITIES.</div>
				<h1>{copy?.title || 'Good work starts with the right people.'}</h1>
				<p>{copy?.body || 'Find local specialists for your next project. Explore their work, start a conversation, and build with confidence.'}</p>

				<Form method="get" action="/contractors" className="search-bar">
					<label>
						<Search size={20} />
						<select name="category" aria-label="Service category">
							<option value="">What needs doing?</option>
							{categories.records.map((c) => (
								<option key={c.id} value={c.id}>
									{c.name}
								</option>
							))}
						</select>
					</label>
					<label>
						<MapPin size={20} />
						<input name="location" placeholder="City or area" aria-label="City or area" />
					</label>
					<button className="red-button">
						Find a professional <ArrowRight size={18} />
					</button>
				</Form>

				<div className="hero-links">
					Planning something bigger?{' '}
					<Link to="/quote">
						Tell us about your project <ArrowRight size={14} />
					</Link>
				</div>

				<ul className="hero-trust">
					<li>
						<ShieldCheck size={18} /> Verified local professionals
					</li>
					<li>
						<Sparkles size={18} /> Real portfolios, not stock photos
					</li>
				</ul>
			</div>

			<figure className="hero-figure">
				<img
					src={HERO_IMG}
					srcSet={HERO_SRCSET}
					sizes="(min-width: 1024px) 50vw, 100vw"
					width={1344}
					height={768}
					alt="Construction professionals and interior designers collaborating over blueprints at a sunlit build site"
					fetchPriority="high"
				/>
				<figcaption>
					<span>01 / SPACES WORTH BUILDING</span>
					<span>From the first idea to the finishing touch.</span>
				</figcaption>
				<div className="hero-badge">
					<strong>10+</strong>
					<span>service categories</span>
				</div>
			</figure>
		</section>
	);
}
