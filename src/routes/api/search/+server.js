import {
    readSearchParams,
    searchWorks
} from '#lib/server/search.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ url, fetch, locals }) {
    const user = await locals.getUser();

    const params = readSearchParams(url, Boolean(user));

    return searchWorks(params, fetch);
}
