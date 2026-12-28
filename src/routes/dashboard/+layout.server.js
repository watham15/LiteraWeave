import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals }) {
	const user = await locals.getUser();

	if (!user) {
		redirect(303, '/login');
	}

	const [folders, tags] = await Promise.all([
		locals.supabase.from('library_folders').select('id, name').eq('user_id', user.id).order('name'),

		locals.supabase.from('library_tags').select('id, name').eq('user_id', user.id).order('name')
	]);

	return {
		folders: folders.data ?? [],
		tags: tags.data ?? [],
		catalogError: Boolean(folders.error || tags.error)
	};
}
