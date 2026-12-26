import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    DATABASE_URL: {
        schema: (value) => value
    },
    ORIGIN: {
        schema: (value) => value
    },
    BETTER_AUTH_SECRET: {
        schema: (value) => value
    }
});
