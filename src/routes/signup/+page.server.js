import { fail, redirect } from '@sveltejs/kit';
import { dev } from '$app/env';
import { createSignupClient } from '#lib/server/supabase.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, cookies }) {
    const user = await locals.getUser();

    if (user) {
        redirect(303, '/dashboard');
    }

    const signupComplete =
        cookies.get('lw_signup_complete') === '1';

    if (signupComplete) {
        cookies.delete('lw_signup_complete', {
            path: '/signup'
        });
    }

    return { signupComplete };
}

/** @type {import('./$types').Actions} */
export const actions = {
    default: async ({ request, cookies, locals, url }) => {
        if (await locals.getUser()) {
            redirect(303, '/dashboard');
        }

        const form = await request.formData();

        const email = String(form.get('email') ?? '').trim();
        const password = String(form.get('password') ?? '');
        const confirmPassword = String(
            form.get('confirmPassword') ?? ''
        );

        if (
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            return fail(400, {
                error: 'Enter a valid email address.',
                email
            });
        }

        if (
            password.length < 8 ||
            new TextEncoder().encode(password).length > 72
        ) {
            return fail(400, {
                error: 'Use a password of at least 8 characters and at most 72 bytes.',
                email
            });
        }

        if (password !== confirmPassword) {
            return fail(400, {
                error: 'Passwords do not match.',
                email
            });
        }

        const supabase = createSignupClient();

        const { data, error } = await supabase.auth.signUp({
            email,
            password
        });

        if (error) {
            return fail(400, {
                error: 'Unable to create account. Check your details or try logging in.',
                email
            });
        }

        if (!data.user || !data.session) {
            return fail(400, {
                error: 'Registration could not be completed. Please contact the administrator.',
                email
            });
        }

        const { error: signOutError } =
            await supabase.auth.signOut({ scope: 'local' });

        if (signOutError) {
            console.warn('Temporary signup session revocation failed.');
        }

        cookies.set('lw_signup_complete', '1', {
            path: '/signup',
            httpOnly: true,
            secure: !dev || url.protocol === 'https:',
            sameSite: 'lax',
            maxAge: 60
        });

        redirect(303, '/signup');
    }
};
