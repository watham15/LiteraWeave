/** @type {import('./$types').PageServerLoad} */
export async function load({ url, fetch }) {
    const query = url.searchParams.get('query')?.trim() ?? '';
    const selectedSort = url.searchParams.get('sort') || 'relevance';
    const requestedPage = Number(url.searchParams.get('page') || 1);
    const yearFrom = url.searchParams.get('yearFrom') || '';
    const yearTo = url.searchParams.get('yearTo') || '';
    const openAccess = url.searchParams.get('openAccess') === 'true';

    const sort = [
        'relevance',
        'newest',
        'oldest',
        'citations',
        'citations_asc'
    ].includes(selectedSort)
        ? selectedSort
        : 'relevance';

    const page = Number.isInteger(requestedPage)
        ? Math.min(1000, Math.max(1, requestedPage))
        : 1;

    const defaults = {
        query,
        sort,
        page,
        yearFrom,
        yearTo,
        openAccess,
        papers: [],
        total: 0,
        totalPages: 0,
        error: null
    };

    if (!query) {
        return defaults;
    }

    const params = new URLSearchParams({
        query,
        page: String(page),
        sort,
        yearFrom,
        yearTo,
        openAccess: String(openAccess)
    });

    try {
        const response = await fetch(`/api/search?${params}`);
        const result = await response.json();

        if (!response.ok) {
            return {
                ...defaults,
                error: result.error || `Search failed (${response.status})`
            };
        }

        return {
            ...defaults,
            papers: result.results,
            total: result.meta.count,
            totalPages: Math.min(
                1000,
                Math.ceil(result.meta.count / 10)
            )
        };
    } catch {
        return {
            ...defaults,
            error: 'Unable to connect to the research API.'
        };
    }
}