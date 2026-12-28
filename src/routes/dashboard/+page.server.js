import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
    if (!(await locals.getUser())) {
        redirect(303, '/login');
    }
}

/** @type {import('./$types').Actions} */
export const actions = {
    logout: async ({ locals }) => {
        const { error } =
            await locals.supabase.auth.signOut({
                scope: 'local'
            });

        if (error) {
            console.warn('Session revocation failed.');
        }

        redirect(303, '/');
    }
};
