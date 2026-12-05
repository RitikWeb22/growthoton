/**
 * SEO helper functions for metadata generation.
 */

export type SeoInput = {
	/** Unique to this page, under ~60 characters. */
	title: string;
	/** Unique to this page, 120-160 characters. */
	description: string;
	/** Canonical path, when it differs from the URL being rendered. */
	path?: string;
	/** Social card image, absolute or root-relative. */
	image?: string;
	/** `article` for blog posts and news, `website` for everything else. */
	type?: 'website' | 'article';
	/**
	 * Keeps the page out of search results while still letting crawlers follow
	 * its links.
	 */
	noindex?: boolean;
	/** Schema.org objects. */
	jsonLd?: object | object[];
};

export const absoluteUrl = (origin: string, target: string): string => {
	if (/^https?:\/\//.test(target)) {
		return target;
	}

	return `${origin}${target.startsWith('/') ? target : `/${target}`}`;
};
