<script>
    import { navigating } from '$app/state';
    import PaperCard from '#lib/components/PaperCard.svelte';
    import SearchFilters from '#lib/components/SearchFilters.svelte';

    /** @type {import('./$types').PageProps} */
    let { data } = $props();

    let loading = $derived(navigating.to !== null);

    let pageNumbers = $derived(
        Array.from(
            { length: Math.min(5, data.totalPages) },
            (_, i) => Math.max(
                1,
                Math.min(data.page - 2, data.totalPages - 4)
            ) + i
        )
    );

    /** @param {number} pageNumber */
    function pageHref(pageNumber) {
        const params = new URLSearchParams({
            query: data.query,
            sort: data.sort,
            yearFrom: data.yearFrom,
            yearTo: data.yearTo,
            openAccess: String(data.openAccess),
            page: String(pageNumber)
        });

        return `?${params}`;
    }
</script>

<svelte:head>
    <title>
        {data.query ? `${data.query} — LiteraWeave` : 'LiteraWeave — Explore Research'}
    </title>

    <meta
        name="description"
        content="Explore academic literature, discover research papers and navigate scholarly connections."
    />
</svelte:head>

{#snippet searchForm()}
    <form method="GET" class="flex gap-2">
        <input
            type="search"
            name="query"
            value={data.query}
            placeholder="Search papers, topics or research..."
            aria-label="Search research papers"
            required
            class="min-w-0 flex-1 rounded-lg border border-stone-300
                   bg-white px-4 py-3 text-sm outline-none
                   focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />

        <button
            type="submit"
            disabled={loading}
            class="rounded-lg bg-stone-900 px-6 py-3 text-sm font-medium
                   text-white transition hover:bg-stone-700 disabled:opacity-50"
        >
            {loading ? 'Searching...' : 'Search'}
        </button>
    </form>
{/snippet}

<main>
    {#if !data.query}

        <!-- Landing page -->

        <section class="mx-auto max-w-3xl px-6 pt-28 pb-24">
            <div class="text-center">
                <h1 class="text-5xl font-semibold tracking-tight sm:text-6xl">
                    Discover research.
                    <span class="block text-indigo-600">Connect knowledge.</span>
                </h1>

                <p class="mx-auto mt-6 max-w-xl text-base leading-relaxed text-stone-500">
                    LiteraWeave is a research discovery platform for exploring academic
                    literature, finding relevant publications and understanding the
                    connections between papers, authors and research topics.
                </p>
            </div>

            <div class="mt-10">
                {@render searchForm()}
            </div>

            <p class="mt-5 text-center text-xs text-stone-400">
                Powered by OpenAlex and open scholarly data.
            </p>
        </section>

        <section class="mx-auto grid max-w-4xl gap-8 px-6 pb-20 sm:grid-cols-3">
            <div class="border-t border-stone-300 pt-5">
                <h2 class="font-semibold">Discover</h2>
                <p class="mt-2 text-sm leading-relaxed text-stone-500">
                    Find relevant academic publications across research disciplines.
                </p>
            </div>

            <div class="border-t border-stone-300 pt-5">
                <h2 class="font-semibold">Explore</h2>
                <p class="mt-2 text-sm leading-relaxed text-stone-500">
                    Explore authors, abstracts, publication metadata and citation counts.
                </p>
            </div>

            <div class="border-t border-stone-300 pt-5">
                <h2 class="font-semibold">Access</h2>
                <p class="mt-2 text-sm leading-relaxed text-stone-500">
                    Discover openly available research and access original publications.
                </p>
            </div>
        </section>

    {:else}

        <!-- Search results page -->

        <section class="mx-auto max-w-4xl px-6 pt-10 pb-6">
            {@render searchForm()}

            <div class="mt-5">
                <SearchFilters
                    query={data.query}
                    sort={data.sort}
                    yearFrom={data.yearFrom}
                    yearTo={data.yearTo}
                    openAccess={data.openAccess}
                />
            </div>
        </section>

        <section class="mx-auto max-w-4xl px-6 pb-16" aria-live="polite">
            {#if loading}
                <p class="py-10 text-center text-stone-500">
                    Retrieving publications...
                </p>

            {:else if data.error}
                <p class="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {data.error}
                </p>

            {:else if data.papers.length > 0}
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4">
                    <p class="text-sm text-stone-500">
                        {data.total.toLocaleString()} results for
                        <span class="font-medium text-stone-900">
                            "{data.query}"
                        </span>
                    </p>

                    <span class="text-xs text-stone-400">
                        Page {data.page} of {data.totalPages}
                    </span>
                </div>

                {#each data.papers as paper (paper.id)}
                    <PaperCard {paper} />
                {/each}

            {:else}
                <p class="py-10 text-center text-stone-500">
                    No matching papers found. Try adjusting your search or filters.
                </p>
            {/if}

            {#if !loading && !data.error && data.totalPages > 1}
                <nav
                    aria-label="Search pagination"
                    data-sveltekit-preload-data="off"
                    class="mt-8 flex flex-wrap items-center justify-center gap-2"
                >
                    {#if data.page > 1}
                        <a
                            href={pageHref(Math.min(data.page - 1, data.totalPages))}
                            class="rounded-lg border border-stone-200 px-3 py-2
                                   text-sm hover:bg-stone-200"
                        >
                            ← Prev
                        </a>
                    {/if}

                    {#each pageNumbers as number (number)}
                        <a
                            href={pageHref(number)}
                            aria-current={data.page === number ? 'page' : undefined}
                            class="rounded-lg border border-stone-200 px-4 py-2
                                   text-sm transition hover:border-stone-900"
                            class:bg-stone-900={data.page === number}
                            class:text-white={data.page === number}
                        >
                            {number}
                        </a>
                    {/each}

                    {#if data.page < data.totalPages}
                        <a
                            href={pageHref(data.page + 1)}
                            class="rounded-lg border border-stone-200 px-3 py-2
                                   text-sm hover:bg-stone-200"
                        >
                            Next →
                        </a>
                    {/if}
                </nav>

                {#if data.total > 10000}
                    <p class="mt-4 text-center text-xs text-stone-400">
                        Only the first 10,000 results are supported via pagination.
                        Please use filters to narrow your search.
                    </p>
                {/if}
            {/if}
        </section>

    {/if}
</main>