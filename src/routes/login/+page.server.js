import { fail, redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
    if (await locals.getUser()) {
        redirect(303, '/dashboard');
    }
}

/** @type {import('./$types').Actions} */
export const actions = {
    default: async ({ request, locals }) => {
        if (await locals.getUser()) {
            redirect(303, '/dashboard');
        }

        const form = await request.formData();

        const email = String(form.get('email') ?? '').trim();
        const password = String(form.get('password') ?? '');

        if (
            !email ||
            email.length > 254 ||
            !password ||
            new TextEncoder().encode(password).length > 72
        ) {
            return fail(400, {
                error: 'Enter a valid email and password.',
                email
            });
        }

        const { data, error } =
            await locals.supabase.auth.signInWithPassword({
                email,
                password
            });

        if (error || !data.session) {
            return fail(400, {
                error: 'Invalid email or password.',
                email
            });
        }

        redirect(303, '/dashboard');
    }
};
