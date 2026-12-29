import { readSearchParams, searchWorks } from '#lib/server/search.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ url, fetch, locals }) {
	const user = await locals.getUser();

	const params = readSearchParams(url, Boolean(user));

	/** @type {string[]} */
	let bookmarkedIds = [];

	let libraryError = false;

	const defaults = {
		...params,
		papers: [],
		total: 0,
		totalPages: 0,
		previewLimited: false,
		bookmarkedIds,
		libraryError,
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

	if (user && result.results.length) {
		const ids = result.results.map((/** @type {{ id: string }} */ paper) => paper.id);

		const { data, error } = await locals.supabase
			.from('library_items')
			.select('work_id')
			.eq('user_id', user.id)
			.in('work_id', ids)
			.not('bookmarked_at', 'is', null);

		libraryError = Boolean(error);

		bookmarkedIds = (data ?? []).map((item) => item.work_id);
	}

	return {
		...defaults,
		papers: result.results,
		total: result.meta.count,

		totalPages: Math.min(params.maxPages, Math.ceil(result.meta.count / params.perPage)),

		previewLimited: !user && result.meta.count > 100,

		bookmarkedIds,
		libraryError
	};
}
