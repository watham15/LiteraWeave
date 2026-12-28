import { error, redirect } from '@sveltejs/kit';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url }) {
	const user = await locals.getUser();

	if (!user) {
		redirect(303, '/login');
	}

	const folderId = url.searchParams.get('folder');
	const tagId = url.searchParams.get('tag');

	if (
		(folderId && tagId) ||
		(folderId && !uuidPattern.test(folderId)) ||
		(tagId && !uuidPattern.test(tagId))
	) {
		error(400, 'Invalid collection.');
	}

	const kind = folderId ? 'folder' : tagId ? 'tag' : 'bookmark';

	const targetId = folderId ?? tagId;

	let title = 'Bookmarks';

	if (targetId) {
		const table = kind === 'folder' ? 'library_folders' : 'library_tags';

		const { data, error: lookupError } = await locals.supabase
			.from(table)
			.select('name')
			.eq('user_id', user.id)
			.eq('id', targetId)
			.maybeSingle();

		if (lookupError) {
			error(500, 'Unable to load collection.');
		}

		if (!data) {
			error(404, 'Collection not found.');
		}

		title = data.name;
	}

	const requestedPage = Number(url.searchParams.get('page') ?? 1);

	const page = Number.isSafeInteger(requestedPage)
		? Math.min(100000, Math.max(1, requestedPage))
		: 1;

	const perPage = 20;

	const table = locals.supabase.from('library_items');

	let query = (
		kind === 'folder'
			? table.select('work_id,metadata,bookmarked_at,library_item_folders!inner(folder_id)', {
					count: 'exact'
				})
			: kind === 'tag'
				? table.select('work_id,metadata,bookmarked_at,library_item_tags!inner(tag_id)', {
						count: 'exact'
					})
				: table.select('work_id,metadata,bookmarked_at', { count: 'exact' })
	).eq('user_id', user.id);

	if (kind === 'folder') {
		query = query.eq('library_item_folders.folder_id', folderId);
	} else if (kind === 'tag') {
		query = query.eq('library_item_tags.tag_id', tagId);
	} else {
		query = query.not('bookmarked_at', 'is', null);
	}

	const result = await query
		.order(kind === 'bookmark' ? 'bookmarked_at' : 'created_at', { ascending: false })
		.order('work_id')
		.range((page - 1) * perPage, page * perPage - 1);

	const totalPages = Math.ceil((result.count ?? 0) / perPage);

	if (!result.error && page > Math.max(1, totalPages)) {
		const params = new URLSearchParams(url.searchParams);

		params.set('page', String(Math.max(1, totalPages)));

		redirect(303, `/dashboard/library?${params}`);
	}

	const create = url.searchParams.get('create');

	return {
		title,
		kind,
		targetId,
		items: result.data ?? [],
		total: result.count ?? 0,
		totalPages,
		page,

		createKind: create === 'folder' || create === 'tag' ? create : null,

		error: result.error ? 'Unable to load publications.' : null
	};
}
