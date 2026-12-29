import { OPENALEX_API_KEY } from '$app/env/private';

const workPattern = /^https:\/\/openalex\.org\/W[0-9]{1,20}$/;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * @param {unknown} value
 * @param {number} max
 */
function safeText(value, max) {
	return typeof value === 'string' ? value.trim().slice(0, max) : null;
}

/** @param {unknown} value */
function safeUrl(value) {
	if (typeof value !== 'string' || value.length > 2048) {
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

/**
 * @param {string} workId
 * @param {typeof fetch} fetcher
 */
async function fetchMetadata(workId, fetcher) {
	const id = workId.split('/').pop();

	const params = new URLSearchParams({
		select: [
			'id',
			'title',
			'doi',
			'type',
			'publication_year',
			'authorships',
			'primary_location',
			'open_access'
		].join(',')
	});

	const headers = new Headers();

	if (OPENALEX_API_KEY) {
		headers.set('Authorization', `Bearer ${OPENALEX_API_KEY}`);
	}

	const response = await fetcher(`https://api.openalex.org/works/${id}?${params}`, { headers });

	if (!response.ok) return null;

	const work = await response.json();

	if (work.id !== workId) return null;

	const authors = Array.isArray(work.authorships)
		? work.authorships
				.slice(0, 50)
				.map((/** @type {{ author?: { display_name?: string } }} */ entry) =>
					safeText(entry?.author?.display_name, 150)
				)
				.filter(Boolean)
		: [];

	return {
		title: safeText(work.title, 1000) ?? 'Untitled publication',

		doi: safeUrl(work.doi),

		type: safeText(work.type, 80),

		publication_year: Number.isInteger(work.publication_year) ? work.publication_year : null,

		authors,

		source_name: safeText(work.primary_location?.source?.display_name, 300),

		source_url: safeUrl(work.primary_location?.landing_page_url),

		is_open_access: work.open_access?.is_oa === true
	};
}

/** @type {import('./$types').RequestHandler} */
export async function GET({ locals, url }) {
	const user = await locals.getUser();

	if (!user) {
		return Response.json({ error: 'Authentication required.' }, { status: 401 });
	}

	const supabase = locals.supabase;
	const workId = url.searchParams.get('workId');

	if (workId && !workPattern.test(workId)) {
		return Response.json({ error: 'Invalid publication.' }, { status: 400 });
	}

	const [folders, tags] = await Promise.all([
		supabase.from('library_folders').select('id, name').eq('user_id', user.id).order('name'),

		supabase.from('library_tags').select('id, name').eq('user_id', user.id).order('name')
	]);

	if (folders.error || tags.error) {
		return Response.json({ error: 'Unable to load library.' }, { status: 500 });
	}

	if (!workId) {
		return Response.json({
			folders: folders.data,
			tags: tags.data
		});
	}

	const [item, memberships, assignments] = await Promise.all([
		supabase
			.from('library_items')
			.select('bookmarked_at')
			.eq('user_id', user.id)
			.eq('work_id', workId)
			.maybeSingle(),

		supabase
			.from('library_item_folders')
			.select('folder_id')
			.eq('user_id', user.id)
			.eq('work_id', workId),

		supabase.from('library_item_tags').select('tag_id').eq('user_id', user.id).eq('work_id', workId)
	]);

	if (item.error || memberships.error || assignments.error) {
		return Response.json({ error: 'Unable to load publication status.' }, { status: 500 });
	}

	return Response.json({
		folders: folders.data,
		tags: tags.data,

		bookmarked: Boolean(item.data?.bookmarked_at),

		folderIds: memberships.data.map((entry) => entry.folder_id),

		tagIds: assignments.data.map((entry) => entry.tag_id)
	});
}

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, locals, url, fetch }) {
	if (request.headers.get('origin') !== url.origin) {
		return Response.json({ error: 'Unauthorized request.' }, { status: 403 });
	}

	const user = await locals.getUser();

	if (!user) {
		return Response.json({ error: 'Authentication required.' }, { status: 401 });
	}

	const body = await request.json().catch(() => null);

	if (!body || typeof body.action !== 'string') {
		return Response.json({ error: 'Invalid request.' }, { status: 400 });
	}

	const supabase = locals.supabase;

	// Create a folder or tag

	if (body.action === 'create-folder' || body.action === 'create-tag') {
		const isFolder = body.action === 'create-folder';

		const name = typeof body.name === 'string' ? body.name.trim() : '';

		if (!name || name.length > 50 || (isFolder && name.toLowerCase() === 'bookmarks')) {
			return Response.json({ error: 'Invalid name.' }, { status: 400 });
		}

		const table = isFolder ? 'library_folders' : 'library_tags';

		const { data, error } = await supabase
			.from(table)
			.insert({
				user_id: user.id,
				name
			})
			.select('id, name')
			.single();

		if (error?.code === '23505') {
			return Response.json({ error: 'This name already exists.' }, { status: 409 });
		}

		if (error) {
			return Response.json({ error: 'Unable to create entry.' }, { status: 500 });
		}

		return Response.json(data, { status: 201 });
	}
	// Rename or delete folders and tags

	const managementAction = /^(rename|delete)-(folder|tag)$/.exec(body.action);

	if (managementAction) {
		const [, operation, kind] = managementAction;

		if (typeof body.targetId !== 'string' || !uuidPattern.test(body.targetId)) {
			return Response.json({ error: 'Invalid entry.' }, { status: 400 });
		}

		const table = kind === 'folder' ? 'library_folders' : 'library_tags';

		if (operation === 'rename') {
			const name = typeof body.name === 'string' ? body.name.trim() : '';

			if (!name || name.length > 50 || (kind === 'folder' && name.toLowerCase() === 'bookmarks')) {
				return Response.json({ error: 'Invalid name.' }, { status: 400 });
			}

			const { data, error } = await supabase
				.from(table)
				.update({ name })
				.eq('user_id', user.id)
				.eq('id', body.targetId)
				.select('id, name')
				.maybeSingle();

			if (error?.code === '23505') {
				return Response.json({ error: 'This name already exists.' }, { status: 409 });
			}

			if (error) {
				return Response.json({ error: 'Unable to rename entry.' }, { status: 500 });
			}

			if (!data) {
				return Response.json({ error: 'Entry not found.' }, { status: 404 });
			}

			return Response.json(data);
		}

		const { data, error } = await supabase
			.from(table)
			.delete()
			.eq('user_id', user.id)
			.eq('id', body.targetId)
			.select('id')
			.maybeSingle();

		if (error) {
			return Response.json({ error: 'Unable to delete entry.' }, { status: 500 });
		}

		if (!data) {
			return Response.json({ error: 'Entry not found.' }, { status: 404 });
		}

		return Response.json({ success: true });
	}

	// Bookmark, folder and tag membership

	const operations = {
		'set-bookmark': 'bookmark',
		'set-folder': 'folder',
		'set-tag': 'tag'
	};

	const kind = Object.entries(operations).find(([action]) => action === body.action)?.[1];

	if (
		!kind ||
		typeof body.workId !== 'string' ||
		!workPattern.test(body.workId) ||
		typeof body.enabled !== 'boolean'
	) {
		return Response.json({ error: 'Invalid operation.' }, { status: 400 });
	}

	const targetId = kind === 'bookmark' ? null : body.targetId;

	if (kind !== 'bookmark' && (typeof targetId !== 'string' || !uuidPattern.test(targetId))) {
		return Response.json({ error: 'Invalid folder or tag.' }, { status: 400 });
	}

	let metadata = null;

	if (body.enabled) {
		const existing = await supabase
			.from('library_items')
			.select('metadata')
			.eq('user_id', user.id)
			.eq('work_id', body.workId)
			.maybeSingle();

		if (existing.error) {
			return Response.json({ error: 'Unable to access library.' }, { status: 500 });
		}

		try {
			metadata = existing.data?.metadata ?? (await fetchMetadata(body.workId, fetch));
		} catch {
			return Response.json({ error: 'Unable to retrieve publication metadata.' }, { status: 502 });
		}

		if (!metadata) {
			return Response.json({ error: 'Publication metadata unavailable.' }, { status: 502 });
		}
	}

	const { error } = await supabase.rpc('set_library_membership', {
		p_work_id: body.workId,
		p_kind: kind,
		p_enabled: body.enabled,
		p_target_id: targetId,
		p_metadata: metadata
	});

	if (error?.code === '23503') {
		return Response.json({ error: 'Folder or tag not found.' }, { status: 404 });
	}

	if (error) {
		return Response.json({ error: 'Unable to update library.' }, { status: 500 });
	}

	return Response.json({ success: true });
}
