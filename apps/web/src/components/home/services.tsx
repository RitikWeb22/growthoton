import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';

export function Services() {
	const c = usePocketbaseRecords('categories', { sort: 'created' });

	return (
		<section className="section services">
			<div className="section-heading">
				<div>
					<span className="eyebrow">THE RIGHT SKILLS FOR YOUR SPACE</span>
					<h2>
						Every project.
						<br />
						A place to start.
					</h2>
				</div>
				<p>From everyday repairs to complete transformations, find the people who do the work.</p>
			</div>

			{c.error ? (
				<p role="alert">
					Services could not load. <button onClick={() => void c.reload()}>Try again</button>
				</p>
			) : (
				<div className="category-grid">
					{c.isLoading ? (
						<p>Loading services…</p>
					) : (
						c.records.map((x, i) => (
							<Link key={x.id} to={'/contractors?category=' + x.id}>
								<span className="number">{String(i + 1).padStart(2, '0')}</span>
								<h3>{x.name}</h3>
								<ArrowUpRight size={20} />
							</Link>
						))
					)}
				</div>
			)}
		</section>
	);
}
