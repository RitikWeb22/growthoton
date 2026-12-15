'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { faqJsonLd } from '@/lib/seo';

export const HOME_FAQS = [
	{
		question: 'How does Growthoton connect homeowners with local specialists?',
		answer:
			'Search by trade and city on Growthoton to compare verified contractors, interior studios, and home service specialists. Every published profile includes services offered, service areas, and direct phone, WhatsApp, and quote options so you speak straight to the business doing the work.',
	},
	{
		question: 'Does Growthoton charge homeowners any booking or referral fee?',
		answer:
			'No. Searching the directory, viewing portfolios, calling or messaging specialists on WhatsApp, and sending project quote briefs are free for homeowners and project owners. You agree on scope and pricing directly with the specialist.',
	},
	{
		question: 'Which home and construction services are available on Growthoton?',
		answer:
			'Growthoton covers 10 core trade categories: Construction & Civil Contractors, Interior Design, Home Renovation, Electrical Services, Plumbing Services, Painting Services, Architecture, AC & HVAC Services, Waterproofing, and Home Maintenance across major Indian cities.',
	},
	{
		question: 'How can a contractor or interior studio list their practice and get more leads?',
		answer:
			'Trade practices can register a public directory profile to showcase projects and receive direct client inquiries. To scale faster, Growthoton also offers Meta Ads, Google Ads, Local SEO, and website development starting under ₹15,000/month.',
	},
	{
		question: 'Are specialists on Growthoton verified?',
		answer:
			'Listings reviewed by our team carry a Verified badge along with real contact numbers, service locations, and project details. You can filter the directory to show verified specialists only before reaching out.',
	},
];

export function HomeFaq() {
	const [openIndex, setOpenIndex] = useState<number | null>(0);
	const schema = faqJsonLd(HOME_FAQS);

	return (
		<section className="lp-section lp-faq" aria-labelledby="lp-faq-title">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
			<div className="container lp-faq-grid">
				<div className="lp-faq-head">
					<h2 id="lp-faq-title" className="lp-display lp-h2">
						Straight answers before you&nbsp;hire.
					</h2>
					<p className="lp-lead">
						Answers on finding specialists, requesting quotes, and listing your practice.
					</p>
					<div className="lp-faq-cta">
						<Link href="/quote" className="lp-btn lp-btn-ghost lp-faq-btn">
							Request a quote
						</Link>
					</div>
				</div>

				<div className="lp-faq-list">
					{HOME_FAQS.map((item, idx) => {
						const isOpen = openIndex === idx;
						const panelId = `lp-faq-panel-${idx}`;
						return (
							<div key={item.question} className={`lp-faq-item${isOpen ? ' is-open' : ''}`}>
								<button
									type="button"
									className="lp-faq-q"
									aria-expanded={isOpen}
									aria-controls={panelId}
									onClick={() => setOpenIndex(isOpen ? null : idx)}
								>
									<span>{item.question}</span>
									<span className="lp-faq-plus-wrap" aria-hidden="true">
										<Plus className="lp-faq-plus" size={16} />
									</span>
								</button>
								<div id={panelId} className="lp-faq-panel" aria-hidden={!isOpen}>
									<div className="lp-faq-panel-inner">
										<p className="lp-faq-a">{item.answer}</p>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
