/** @type {import('./$types').PageServerLoad} */
export async function load({ url, fetch }) {
    const query = url.searchParams.get('query')?.trim() ?? '';

    const empty = {
        query,
        papers: [],
        total: 0,
        error: null
    };

    if (!query) {
        return empty;
    }

    try {
        const response = await fetch(
            `/api/search?query=${encodeURIComponent(query)}`
        );

        if (!response.ok) {
            return {
                ...empty,
                error: `Search failed (${response.status})`
            };
        }

        const result = await response.json();

        return {
            query,
            papers: result.results,
            total: result.meta.count,
            error: null
        };
    } catch {
        return {
            ...empty,
            error: 'Unable to connect to the research API.'
        };
    }
}