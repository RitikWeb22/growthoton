import { Link } from 'react-router';
import { ArrowUpRight, TrendingUp } from 'lucide-react';

const PORTRAIT =
	'https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/92c497b9-b204-4b17-97e0-e0bc41e6e5e8.png';
const PORTRAIT_SRCSET =
	'https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/92c497b9-b204-4b17-97e0-e0bc41e6e5e8.png?width=375 375w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/92c497b9-b204-4b17-97e0-e0bc41e6e5e8.png?width=768 768w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/92c497b9-b204-4b17-97e0-e0bc41e6e5e8.png?width=1024 1024w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/92c497b9-b204-4b17-97e0-e0bc41e6e5e8.png 1216w';

export function ForProfessionals() {
	return (
		<section className="section for-pros">
			<figure className="for-pros-media">
				<img
					src={PORTRAIT}
					srcSet={PORTRAIT_SRCSET}
					sizes="(min-width: 1024px) 45vw, 100vw"
					width={1216}
					height={912}
					alt="Confident tradesperson standing in a finished modern interior"
					loading="lazy"
				/>
				<div className="for-pros-badge">
					<TrendingUp size={20} />
					<span>Get discovered by customers near you</span>
				</div>
			</figure>
			<div className="for-pros-content">
				<span className="eyebrow">FOR THE PEOPLE WHO BUILD</span>
				<h2>
					Your craft.
					<br />
					A wider audience.
				</h2>
				<p>
					List your business so local customers can find you, see your real project portfolio, and
					reach out directly. Or talk to us about digital marketing that puts your work in front of
					the right people.
				</p>
				<div className="for-pros-actions">
					<Link className="red-button" to="/register">
						Register your business <ArrowUpRight size={18} />
					</Link>
					<Link className="text-link" to="/marketing">
						Explore digital marketing <ArrowUpRight size={18} />
					</Link>
				</div>
			</div>
		</section>
	);
}
