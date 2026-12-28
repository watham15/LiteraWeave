import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { dev } from '$app/env';

import {
    PUBLIC_SUPABASE_URL,
    PUBLIC_SUPABASE_PUBLISHABLE_KEY
} from '$app/env/private';

/**
 * @param {import('@sveltejs/kit').RequestEvent} event
 */
export function createSupabase(event) {
    let headersSet = false;

    return createServerClient(
        PUBLIC_SUPABASE_URL,
        PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        {
            cookies: {
                getAll() {
                    return event.cookies.getAll();
                },

                setAll(cookiesToSet, headers) {
                    for (const { name, value, options } of cookiesToSet) {
                        event.cookies.set(name, value, {
                            ...options,
                            path: '/',
                            httpOnly: true,
                            secure: !dev || event.url.protocol === 'https:',
                            sameSite: 'lax'
                        });
                    }

                    if (!headersSet) {
                        const responseHeaders = new Headers(headers);

                        responseHeaders.set(
                            'cache-control',
                            'private, no-store'
                        );

                        event.setHeaders(
                            Object.fromEntries(responseHeaders)
                        );

                        headersSet = true;
                    }
                }
            }
        }
    );
}

export function createSignupClient() {
    return createClient(
        PUBLIC_SUPABASE_URL,
        PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false,
                flowType: 'implicit'
            }
        }
    );
}
