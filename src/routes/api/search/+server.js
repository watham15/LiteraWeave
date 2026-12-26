/** @type {import('./$types').RequestHandler} */
export async function GET({ url, fetch }) {
    const query = url.searchParams.get('query')?.trim();

    if (!query) {
        return Response.json(
            { error: 'Search query is required' },
            { status: 400 }
        );
    }

    const params = new URLSearchParams({
        search: query,
        per_page: '10',
        select: 'id,doi,title,publication_year,authorships,cited_by_count,abstract_inverted_index,primary_location,open_access'
    });

    const response = await fetch(
        `https://api.openalex.org/works?${params}`
    );

    if (!response.ok) {
        return Response.json(
            {
                status: response.status,
                error: await response.text()
            },
            { status: response.status }
        );
    }

    return Response.json(await response.json());
}