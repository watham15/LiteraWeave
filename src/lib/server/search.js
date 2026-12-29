import { OPENALEX_API_KEY } from '$app/env/private';

const PER_PAGE = 10;
const TOP_MATCHES = 100;
const MAX_USER_PAGES = 1000;

const SORTS = new Set(['relevance', 'newest', 'oldest', 'citations', 'citations_asc']);

const FIELDS = [
	'id',
	'doi',
	'title',
	'publication_year',
	'publication_date',
	'authorships',
	'cited_by_count',
	'abstract_inverted_index',
	'primary_location',
	'open_access'
].join(',');

/**
 * @typedef {{
 *     id: string,
 *     publication_date?: string | null,
 *     cited_by_count?: number | null
 * }} Work
 */

/**
 * @typedef {{
 *     meta: {
 *         count: number,
 *         timed_out?: boolean
 *     },
 *     results: Work[]
 * }} WorkList
 */

/** @type {Map<string, {expires: number, data: WorkList}>} */
const cache = new Map();

const CACHE_MS = 5 * 60 * 1000;
const MAX_CACHED_SEARCHES = 8;

/**
 * @param {URL} url
 * @param {boolean} authenticated
 */
export function readSearchParams(url, authenticated) {
	const p = url.searchParams;

	const requestedSort = p.get('sort') ?? 'relevance';

	const sort = authenticated && SORTS.has(requestedSort) ? requestedSort : 'relevance';

	const all = authenticated && sort === 'relevance' && p.get('scope') === 'all';

	const maxPages = all ? MAX_USER_PAGES : TOP_MATCHES / PER_PAGE;

	const requestedPage = Number(p.get('page') ?? 1);

	return {
		query: p.get('query')?.trim() ?? '',
		sort,
		scope: all ? 'all' : 'top',
		page: Number.isInteger(requestedPage) ? Math.min(maxPages, Math.max(1, requestedPage)) : 1,
		maxPages,
		perPage: PER_PAGE,
		yearFrom: p.get('yearFrom') ?? '',
		yearTo: p.get('yearTo') ?? '',
		openAccess: p.get('openAccess') === 'true'
	};
}

/**
 * @param {string} query
 */
function buildQuery(query) {
	const words = query.split(/\s+/);

	const plain =
		words.length >= 2 &&
		words.length <= 4 &&
		words.every((word) => /^[\p{L}\p{M}\p{N}'’-]+$/u.test(word)) &&
		!words.some((word) => /^(AND|OR|NOT)$/.test(word));

	return plain ? '"' + words.join(' ') + '"' : query;
}

/**
 * @param {Work[]} works
 * @param {string} sort
 */
function orderWorks(works, sort) {
	if (sort === 'relevance') {
		return works;
	}

	const byDate = sort === 'newest' || sort === 'oldest';

	const direction = sort === 'oldest' || sort === 'citations_asc' ? 1 : -1;

	return [...works].sort((a, b) => {
		const x = byDate ? a.publication_date || null : a.cited_by_count;

		const y = byDate ? b.publication_date || null : b.cited_by_count;

		if (x == null) return y == null ? 0 : 1;
		if (y == null) return -1;

		if (x === y) return 0;

		return x < y ? -direction : direction;
	});
}

/**
 * @param {string} message
 * @param {number} status
 */
function failure(message, status) {
	return Response.json({ error: message }, { status });
}

/**
 * @param {ReturnType<typeof readSearchParams>} params
 * @param {typeof fetch} fetcher
 */
export async function searchWorks(params, fetcher) {
	const { query, sort, scope, yearFrom, yearTo, openAccess } = params;

	if (!query || query.length > 500) {
		return failure('Enter a valid search query.', 400);
	}

	if (
		(yearFrom && !/^\d{4}$/.test(yearFrom)) ||
		(yearTo && !/^\d{4}$/.test(yearTo)) ||
		(yearFrom && yearTo && yearFrom > yearTo)
	) {
		return failure('Invalid publication year range.', 400);
	}

	const filters = [];

	if (yearFrom) {
		filters.push(`from_publication_date:${yearFrom}-01-01`);
	}

	if (yearTo) {
		filters.push(`to_publication_date:${yearTo}-12-31`);
	}

	if (openAccess) {
		filters.push('is_oa:true');
	}

	const top = scope !== 'all' || sort !== 'relevance';

	const expression = buildQuery(query);

	const search = new URLSearchParams({
		'search.title_and_abstract': expression,
		sort: 'relevance_score:desc',
		page: top ? '1' : String(params.page),
		per_page: String(top ? TOP_MATCHES : PER_PAGE),
		select: FIELDS
	});

	if (filters.length) {
		search.set('filter', filters.join(','));
	}

	const url = `https://api.openalex.org/works?${search}`;

	const cached = cache.get(url);

	let data = cached && cached.expires > Date.now() ? cached.data : undefined;

	if (!data) {
		const signal = AbortSignal.timeout(12000);

		try {
			const response = await fetcher(url, {
				headers: OPENALEX_API_KEY
					? {
							Authorization: `Bearer ${OPENALEX_API_KEY}`
						}
					: {},
				signal
			});

			if (!response.ok) {
				const retry = response.headers.get('retry-after');

				const message =
					response.status === 429
						? 'OpenAlex rate limit reached. Please try again later.'
						: `OpenAlex API request failed (${response.status}).`;

				return Response.json(
					{ error: message },
					{
						status: response.status,
						headers: retry ? { 'Retry-After': retry } : {}
					}
				);
			}

			/** @type {WorkList} */
			const result = await response.json();

			if (result?.meta?.timed_out) {
				return failure('OpenAlex timed out. Try a narrower search.', 504);
			}

			if (
				!Array.isArray(result?.results) ||
				!Number.isSafeInteger(result.meta?.count) ||
				result.meta.count < 0 ||
				result.results.some((work) => !work?.id)
			) {
				return failure('Invalid response from OpenAlex.', 502);
			}

			data = result;
		} catch {
			if (signal.aborted) {
				return failure('OpenAlex timed out.', 504);
			}

			return failure('Unable to read results from OpenAlex.', 502);
		}

		if (top) {
			cache.delete(url);

			if (cache.size >= MAX_CACHED_SEARCHES) {
				const oldest = cache.keys().next().value;

				if (oldest !== undefined) {
					cache.delete(oldest);
				}
			}

			cache.set(url, {
				data,
				expires: Date.now() + CACHE_MS
			});
		}
	}

	const works = top ? data.results.slice(0, TOP_MATCHES) : data.results;

	const count = top ? works.length : Math.min(data.meta.count, MAX_USER_PAGES * PER_PAGE);

	const page = top ? Math.min(params.page, Math.max(1, Math.ceil(count / PER_PAGE))) : params.page;

	const start = top ? (page - 1) * PER_PAGE : 0;

	return Response.json({
		meta: {
			count,
			page,
			per_page: PER_PAGE,
			total_matches: data.meta.count,
			effective_query: expression,
			scope: top ? 'top' : 'all'
		},
		results: orderWorks(works, sort).slice(start, start + PER_PAGE)
	});
}
