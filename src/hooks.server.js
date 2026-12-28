import { createSupabase } from '#lib/server/supabase.js';

/** @type {import('@sveltejs/kit/hooks').Handle} */
export const handle = async ({ event, resolve }) => {
    event.locals.supabase = createSupabase(event);

    /** @type {Promise<import('@supabase/supabase-js').User | null> | undefined} */
    let userPromise;

    event.locals.getUser = () => {
        userPromise ??= (async () => {
            const { data, error } =
                await event.locals.supabase.auth.getUser();

            return error ? null : data.user;
        })();

        return userPromise;
    };

    const response = await resolve(event);

    const securedResponse = new Response(response.body, response);

    securedResponse.headers.set('Cache-Control', 'private, no-store');
    securedResponse.headers.set('X-Content-Type-Options', 'nosniff');
    securedResponse.headers.set('X-Frame-Options', 'DENY');

    securedResponse.headers.set(
        'Referrer-Policy',
        'strict-origin-when-cross-origin'
    );

    return securedResponse;
};
