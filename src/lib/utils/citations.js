import { Cite, plugins } from '@citation-js/core';
import '@citation-js/plugin-csl';
import '@citation-js/plugin-bibtex';

import mlaStyle from '../csl/mla.csl?raw';
import chicagoStyle from '../csl/chicago.csl?raw';

const csl = plugins.config.get('@csl');

csl.styles.add('mla', mlaStyle);
csl.styles.add('chicago', chicagoStyle);

/** @typedef {'apa' | 'mla' | 'chicago' | 'bibtex'} CitationFormat */

/**
 * @typedef {Object} Publication
 * @property {string} [id]
 * @property {string} [work_id]
 * @property {string} [title]
 * @property {string} [display_name]
 * @property {string} [doi]
 * @property {string} [type]
 * @property {number} [publication_year]
 * @property {string} [publication_date]
 * @property {number} [cited_by_count]
 * @property {string[]} [authors]
 * @property {{ author?: { display_name?: string } }[]} [authorships]
 * @property {{
 *     source?: { display_name?: string, type?: string },
 *     landing_page_url?: string
 * }} [primary_location]
 * @property {{ is_oa?: boolean, oa_url?: string }} [open_access]
 * @property {boolean} [is_open_access]
 * @property {string} [source_name]
 * @property {string} [source_url]
 * @property {string} [abstract]
 * @property {Record<string, number[]>} [abstract_inverted_index]
 * @property {{
 *     volume?: string,
 *     issue?: string,
 *     first_page?: string,
 *     last_page?: string
 * }} [biblio]
 */

export const citationFormats = [
	{ value: 'apa', label: 'APA 7' },
	{ value: 'mla', label: 'MLA 9' },
	{ value: 'chicago', label: 'Chicago' },
	{ value: 'bibtex', label: 'BibTeX' }
];

/** @param {unknown} value */
export function safeLink(value) {
	if (typeof value !== 'string' || !value) {
		return null;
	}

	try {
		const url = new URL(value);

		if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
			return null;
		}

		return url.href;
	} catch {
		return null;
	}
}

/** @param {string | undefined} value */
function normalizeDoi(value) {
	if (!value) return '';

	const doi = value
		.trim()
		.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
		.replace(/^doi:\s*/i, '');

	return /^10\.\d{4,9}\/\S+$/i.test(doi) ? doi : '';
}

/** @param {Publication} paper */
function getAuthors(paper) {
	if (Array.isArray(paper.authorships)) {
		return paper.authorships
			.map((entry) => entry.author?.display_name)
			.filter((name) => typeof name === 'string' && name.trim());
	}

	return Array.isArray(paper.authors)
		? paper.authors.filter((name) => typeof name === 'string' && name.trim())
		: [];
}

/** @param {Publication} paper */
function getAbstract(paper) {
	if (paper.abstract) return paper.abstract;

	if (!paper.abstract_inverted_index) return '';

	/** @type {string[]} */
	const words = [];

	for (const [word, positions] of Object.entries(paper.abstract_inverted_index)) {
		for (const position of positions) {
			if (Number.isInteger(position) && position >= 0 && position < 100000) {
				words[position] = word;
			}
		}
	}

	return words.filter(Boolean).join(' ');
}

/** @param {Publication} paper */
export function getPublicationDetails(paper) {
	const doi = normalizeDoi(paper.doi);
	const firstPage = paper.biblio?.first_page ?? '';
	const lastPage = paper.biblio?.last_page ?? '';

	const pages =
		firstPage && lastPage && firstPage !== lastPage
			? `${firstPage}–${lastPage}`
			: firstPage || lastPage;

	return {
		id: paper.id ?? paper.work_id ?? '',
		title: paper.title ?? paper.display_name ?? 'Untitled publication',

		authors: getAuthors(paper),

		year: paper.publication_year ?? null,
		date: paper.publication_date ?? '',
		type: paper.type ?? 'publication',

		source: paper.primary_location?.source?.display_name ?? paper.source_name ?? '',

		sourceType: paper.primary_location?.source?.type ?? '',

		sourceUrl: safeLink(paper.primary_location?.landing_page_url) ?? safeLink(paper.source_url),

		openAccess: paper.open_access?.is_oa ?? paper.is_open_access ?? false,

		fullTextUrl: safeLink(paper.open_access?.oa_url),

		doi,
		doiUrl: doi ? safeLink(`https://doi.org/${doi}`) : null,

		citationCount: paper.cited_by_count ?? null,
		volume: paper.biblio?.volume ?? '',
		issue: paper.biblio?.issue ?? '',
		pages,
		abstract: getAbstract(paper)
	};
}

/** @param {string} name */
function formatAuthor(name) {
	if (name.includes(',')) {
		const [family, ...given] = name.split(',');

		return {
			family: family.trim(),
			given: given.join(',').trim()
		};
	}

	const parts = name.trim().split(/\s+/);

	if (parts.length === 1) {
		return { literal: name };
	}

	return {
		family: parts.pop(),
		given: parts.join(' ')
	};
}

/**
 * @param {string} type
 * @param {string} sourceType
 */
function getCslType(type, sourceType) {
	switch (type) {
		case 'article':
			return sourceType === 'conference' ? 'paper-conference' : 'article-journal';

		case 'book':
			return 'book';

		case 'book-chapter':
			return 'chapter';

		case 'dissertation':
			return 'thesis';

		case 'conference-paper':
			return 'paper-conference';

		case 'report':
			return 'report';

		case 'dataset':
			return 'dataset';

		case 'review':
			return 'article-journal';

		case 'preprint':
			return 'article';

		default:
			return 'document';
	}
}

/**
 * @param {Publication} paper
 * @param {CitationFormat} format
 */
export function generateCitation(paper, format) {
	const details = getPublicationDetails(paper);

	const record = {
		id: details.id.split('/').pop() || 'publication',

		type: getCslType(details.type, details.sourceType),

		title: details.title,

		author: details.authors.filter((name) => typeof name === 'string').map(formatAuthor),

		issued: details.year ? { 'date-parts': [[details.year]] } : undefined,

		'container-title': details.source || undefined,

		volume: details.volume || undefined,
		issue: details.issue || undefined,
		page: details.pages || undefined,
		DOI: details.doi || undefined,

		URL: details.sourceUrl ?? undefined
	};

	const cite = new Cite([record]);

	if (format === 'bibtex') {
		return String(cite.format('bibtex')).trim();
	}

	return String(
		cite.format('bibliography', {
			format: 'text',
			style: format,
			lang: 'en-US'
		})
	).trim();
}
