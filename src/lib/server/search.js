import { OPENALEX_API_KEY } from '$app/env/private';

const sorts = new Map([
    ['relevance', 'relevance_score:desc'],
    ['newest', 'publication_date:desc'],
    ['oldest', 'publication_date:asc'],
    ['citations', 'cited_by_count:desc'],
    ['citations_asc', 'cited_by_count:asc']
]);

const PER_PAGE = 10;
const GUEST_MAX_PAGES = 10;
const USER_MAX_PAGES = 1000;

/**
 * @param {URL} url
 * @param {boolean} authenticated
 */
export function readSearchParams(url, authenticated) {
    const query = url.searchParams.get('query')?.trim() ?? '';

    const requestedSort =
        url.searchParams.get('sort') ?? 'relevance';

    const requestedPage = Number(
        url.searchParams.get('page') ?? 1
    );

    const maxPages = authenticated
        ? USER_MAX_PAGES
        : GUEST_MAX_PAGES;

    const sort =
        authenticated && sorts.has(requestedSort)
            ? requestedSort
            : 'relevance';

    const page = Number.isInteger(requestedPage)
        ? Math.min(maxPages, Math.max(1, requestedPage))
        : 1;

    return {
        query,
        sort,
        page,
        maxPages,
        perPage: PER_PAGE,
        yearFrom: url.searchParams.get('yearFrom') ?? '',
        yearTo: url.searchParams.get('yearTo') ?? '',
        openAccess: url.searchParams.get('openAccess') === 'true'
    };
}

/**
 * @param {ReturnType<typeof readSearchParams>} params
 * @param {typeof fetch} fetcher
 */
export async function searchWorks(params, fetcher) {
    const { query, sort, page, yearFrom, yearTo, openAccess } = params;

    if (!query || query.length > 500) {
        return Response.json(
            { error: 'Enter a valid search query.' },
            { status: 400 }
        );
    }

    if (
        (yearFrom && !/^\d{4}$/.test(yearFrom)) ||
        (yearTo && !/^\d{4}$/.test(yearTo)) ||
        (yearFrom && yearTo && Number(yearFrom) > Number(yearTo))
    ) {
        return Response.json(
            { error: 'Invalid publication year range.' },
            { status: 400 }
        );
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

    const searchParams = new URLSearchParams({
        'search.title_abstract_keywords': query,
        page: String(page),
        per_page: String(PER_PAGE),
        sort: sorts.get(sort) ?? 'relevance_score:desc',
        select: [
            'id',
            'doi',
            'title',
            'publication_year',
            'authorships',
            'cited_by_count',
            'abstract_inverted_index',
            'primary_location',
            'open_access'
        ].join(',')
    });

    if (filters.length) {
        searchParams.set('filter', filters.join(','));
    }

    if (OPENALEX_API_KEY) {
        searchParams.set('api_key', OPENALEX_API_KEY);
    }

    try {
        const response = await fetcher(
            `https://api.openalex.org/works?${searchParams}`
        );

        if (!response.ok) {
            return Response.json(
                {
                    error: `OpenAlex API request failed (${response.status})`
                },
                { status: response.status }
            );
        }

        const result = await response.json();

        if (
            !Array.isArray(result.results) ||
            !Number.isFinite(result.meta?.count)
        ) {
            return Response.json(
                { error: 'Invalid response from OpenAlex.' },
                { status: 502 }
            );
        }

        return Response.json({
            meta: {
                count: result.meta.count,
                page,
                per_page: PER_PAGE
            },
            results: result.results.slice(0, PER_PAGE)
        });
    } catch {
        return Response.json(
            { error: 'Unable to connect to OpenAlex.' },
            { status: 502 }
        );
    }
}
