const sorts = new Map([
    ['relevance', 'relevance_score:desc'],
    ['newest', 'publication_date:desc'],
    ['oldest', 'publication_date:asc'],
    ['citations', 'cited_by_count:desc']
]);

import { OPENALEX_API_KEY } from '$app/env/private';

/** @type {import('./$types').RequestHandler} */
export async function GET({ url, fetch }) {
    const query = url.searchParams.get('query')?.trim();
    const sort = url.searchParams.get('sort') || 'relevance';
    const requestedPage = Number(url.searchParams.get('page') || 1);
    const yearFrom = url.searchParams.get('yearFrom') || '';
    const yearTo = url.searchParams.get('yearTo') || '';
    const openAccess = url.searchParams.get('openAccess') === 'true';

    const page = Number.isInteger(requestedPage)
        ? Math.min(1000, Math.max(1, requestedPage))
        : 1;

    if (!query) {
        return Response.json(
            { error: 'Search query is required' },
            { status: 400 }
        );
    }

    if (
        (yearFrom && !/^\d{4}$/.test(yearFrom)) ||
        (yearTo && !/^\d{4}$/.test(yearTo)) ||
        (yearFrom && yearTo && Number(yearFrom) > Number(yearTo))
    ) {
        return Response.json(
            { error: 'Invalid publication year range' },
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

    const params = new URLSearchParams({
        search: query,
        page: String(page),
        per_page: '10',
        sort: sorts.get(sort) ?? 'relevance_score:desc',
        select: 'id,doi,title,publication_year,authorships,cited_by_count,abstract_inverted_index,primary_location,open_access'
    });

    if (filters.length) {
        params.set('filter', filters.join(','));
    }

    if (OPENALEX_API_KEY) {
        params.set('api_key', OPENALEX_API_KEY);
    }
    const response = await fetch(
        `https://api.openalex.org/works?${params}`
    );

    if (!response.ok) {
        console.error('OpenAlex API error:', response.status);

        return Response.json(
            {
                status: response.status,
                error: `OpenAlex API request failed (${response.status})`
            },
            { status: response.status }
        );
    }

    return Response.json(await response.json());
}