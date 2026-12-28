import {
    readSearchParams,
    searchWorks
} from '#lib/server/search.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ url, fetch, locals }) {
    const user = await locals.getUser();

    const params = readSearchParams(url, Boolean(user));

    const defaults = {
        ...params,
        papers: [],
        total: 0,
        totalPages: 0,
        previewLimited: false,
        error: null
    };

    if (!params.query) {
        return defaults;
    }

    const response = await searchWorks(params, fetch);
    const result = await response.json();

    if (!response.ok) {
        return {
            ...defaults,
            error: result.error ?? 'Search request failed.'
        };
    }

    return {
        ...defaults,
        papers: result.results,
        total: result.meta.count,

        totalPages: Math.min(
            params.maxPages,
            Math.ceil(result.meta.count / params.perPage)
        ),

        previewLimited:
            !user && result.meta.count > 100
    };
}
