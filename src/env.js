import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    OPENALEX_API_KEY: {
        schema: (value) => value ?? ''
    },

    PUBLIC_SUPABASE_URL: {
        schema: (value) => {
            if (!value) {
                throw new Error('Supabase URL is required');
            }

            let url;

            try {
                url = new URL(value);
            } catch {
                throw new Error('Invalid Supabase URL');
            }

            if (
                url.protocol !== 'https:' ||
                url.username ||
                url.password ||
                url.pathname !== '/' ||
                url.search ||
                url.hash
            ) {
                throw new Error('Supabase URL must be an HTTPS origin');
            }

            return url.origin;
        }
    },

    PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
        schema: (value) => {
            if (!value?.startsWith('sb_publishable_')) {
                throw new Error('A Supabase publishable key is required');
            }

            return value;
        }
    }
});
