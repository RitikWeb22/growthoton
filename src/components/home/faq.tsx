import { Plus } from 'lucide-react';
import { faqJsonLd } from '@/lib/seo';

export const HOME_FAQS = [
	{
		question: 'How does Growthoton connect homeowners with local contractors?',
		answer:
			'Search by trade and city on Growthoton to compare verified contractors, interior studios, and home service specialists. Every published profile includes services offered, service areas, and direct phone, WhatsApp, and quote inquiry options so you speak straight to the business doing the work.',
	},
	{
		question: 'Does Growthoton charge homeowners any booking or referral fee?',
		answer:
			'No. Searching the directory, viewing portfolios, calling or messaging contractors on WhatsApp, and sending project quote briefs are completely free for homeowners and project owners. You agree on scope and pricing directly with the contractor.',
	},
	{
		question: 'Which home and construction services are available on Growthoton?',
		answer:
			'Growthoton covers 10 core trade categories: Construction & Civil Contractors, Interior Design, Home Renovation, Electrical Services, Plumbing Services, Painting Services, Architecture, AC & HVAC Services, Waterproofing, and Home Maintenance across major Indian cities.',
	},
	{
		question: 'How can a contractor or interior studio list their business and get more leads?',
		answer:
			'Trade businesses can register a public directory profile on the List Your Business page to showcase projects and receive direct client inquiries. To scale faster, Growthoton also offers Meta Ads, Google Ads, Local SEO, and website development starting under ₹15,000/month.',
	},
	{
		question: 'Are contractors on Growthoton verified?',
		answer:
			'Listings reviewed by our team carry a Verified badge along with real contact numbers, service locations, and project details. You can filter the Contractors Directory to show verified professionals only before reaching out.',
	},
];

export function HomeFaq() {
	const schema = faqJsonLd(HOME_FAQS);

	return (
		<section className="lp-section lp-faq" aria-labelledby="lp-faq-title">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
			<div className="container lp-faq-grid">
				<div className="lp-faq-head" data-reveal>
					<p className="lp-kicker">Common questions</p>
					<h2 id="lp-faq-title" className="lp-display lp-h2">
						Straight answers before you&nbsp;hire.
					</h2>
					<p className="lp-lead">
						Everything homeowners and trade businesses ask about finding contractors, requesting quotes, and
						growing on Growthoton.
					</p>
				</div>

				<div className="lp-faq-list" data-reveal>
					{HOME_FAQS.map((item, idx) => (
						<details key={item.question} className="lp-faq-item" open={idx === 0}>
							<summary className="lp-faq-q">
								<span>{item.question}</span>
								<Plus className="lp-faq-plus" size={18} aria-hidden="true" />
							</summary>
							<p className="lp-faq-a">{item.answer}</p>
						</details>
					))}
				</div>
			</div>
		</section>
	);
}
