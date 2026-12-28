/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals }) {
    const user = await locals.getUser();

    return {
        user: user
            ? {
                  id: user.id,
                  email: user.email ?? null
              }
            : null
    };
}
