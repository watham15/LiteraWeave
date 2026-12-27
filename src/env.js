import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    OPENALEX_API_KEY: {
        schema: (value) => value ?? ''
    }
});