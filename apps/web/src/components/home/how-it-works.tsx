import { Link } from 'react-router';
import { Search, MessagesSquare, Hammer, ArrowRight } from 'lucide-react';

const ILLUSTRATION =
	'https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/2bac2830-9005-49ac-b8ee-7acb1e7d9f97.png';
const ILLUSTRATION_SRCSET =
	'https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/2bac2830-9005-49ac-b8ee-7acb1e7d9f97.png?width=375 375w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/2bac2830-9005-49ac-b8ee-7acb1e7d9f97.png?width=768 768w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/2bac2830-9005-49ac-b8ee-7acb1e7d9f97.png?width=1024 1024w, https://images.hostinger.com/007697f1-2af4-41b1-984d-1cc0da2ca70a/2bac2830-9005-49ac-b8ee-7acb1e7d9f97.png 1280w';

const STEPS = [
	{
		icon: Search,
		title: 'Search by service & place',
		body: 'Browse verified professionals across construction, design, electrical, plumbing and more — filtered to your city or area.',
	},
	{
		icon: MessagesSquare,
		title: 'Connect directly',
		body: 'Open a profile, explore real project portfolios, and send a private inquiry with your requirements and timeline.',
	},
	{
		icon: Hammer,
		title: 'Build with confidence',
		body: 'Compare specialists, ask the right questions, and start your project with someone whose work you have already seen.',
	},
];

export function HowItWorks() {
	return (
		<section className="section how-it-works">
			<div className="how-media">
				<img
					src={ILLUSTRATION}
					srcSet={ILLUSTRATION_SRCSET}
					sizes="(min-width: 1024px) 45vw, 100vw"
					width={1280}
					height={853}
					alt="Illustration of a homeowner and a contractor shaking hands over a finished renovation"
					loading="lazy"
				/>
			</div>
			<div className="how-content">
				<span className="eyebrow">HOW GROWTHOTON WORKS</span>
				<h2>From idea to finished<br />in three clear steps.</h2>
				<ol className="steps">
					{STEPS.map((step, i) => (
						<li key={step.title}>
							<span className="step-number">{String(i + 1).padStart(2, '0')}</span>
							<div>
								<step.icon size={22} />
								<h3>{step.title}</h3>
								<p>{step.body}</p>
							</div>
						</li>
					))}
				</ol>
				<Link className="red-button" to="/contractors">
					Start searching <ArrowRight size={18} />
				</Link>
			</div>
		</section>
	);
}
