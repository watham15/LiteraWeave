import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals }) {
	const user = await locals.getUser();

	if (!user) {
		redirect(303, '/login');
	}
}
