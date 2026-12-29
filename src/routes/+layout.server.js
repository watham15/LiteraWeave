/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals, depends }) {
	depends('app:library-catalog');

	const user = await locals.getUser();

	if (!user) {
		return {
			user: null,
			folders: [],
			tags: [],
			catalogError: false
		};
	}

	const [folders, tags] = await Promise.all([
		locals.supabase.from('library_folders').select('id, name').eq('user_id', user.id).order('name'),
		locals.supabase.from('library_tags').select('id, name').eq('user_id', user.id).order('name')
	]);

	return {
		user: {
			id: user.id,
			email: user.email ?? null
		},
		folders: folders.data ?? [],
		tags: tags.data ?? [],
		catalogError: Boolean(folders.error || tags.error)
	};
}
