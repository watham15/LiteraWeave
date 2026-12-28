<script>
    import { navigating } from '$app/state';
    import PaperCard from '#lib/components/PaperCard.svelte';
    import SearchFilters from '#lib/components/SearchFilters.svelte';

    /** @type {{ data: import('./$types').PageData }} */
    let { data } = $props();

    let view = $state('list');

    let pageNumbers = $derived.by(() => {
        const start = Math.max(
            1,
            Math.min(data.page - 2, data.totalPages - 4)
        );

        const end = Math.min(data.totalPages, start + 4);

        return Array.from(
            { length: Math.max(0, end - start + 1) },
            (_, index) => start + index
        );
    });

    /**
     * @param {number} page
     */
    function pageHref(page) {
        const params = new URLSearchParams({
            query: data.query,
            sort: data.sort,
            page: String(page)
        });

        if (data.yearFrom) {
            params.set('yearFrom', data.yearFrom);
        }

        if (data.yearTo) {
            params.set('yearTo', data.yearTo);
        }

        if (data.openAccess) {
            params.set('openAccess', 'true');
        }

        return `/?${params}`;
    }

    const inputClass =
        'min-w-0 flex-1 rounded-lg border border-control bg-surface px-4 py-3 text-sm text-ink';

    const buttonClass =
        'cursor-pointer rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-ink transition-colors hover:bg-primary-hover';
</script>

<svelte:head>
    <title>
        {data.query ? `${data.query} — LiteraWeave` : 'LiteraWeave'}
    </title>
</svelte:head>

{#if !data.query}
    <section
        class="mx-auto grid min-h-[75vh] max-w-6xl
               grid-cols-1 items-center gap-12
               px-6 py-16 lg:grid-cols-2 lg:gap-20"
    >
        <!-- Description -->

        <div>
            <h1
                class="font-serif text-5xl leading-tight
                       tracking-tight text-ink md:text-6xl"
            >
                A quieter space for academic discovery.
            </h1>

            <p class="mt-6 max-w-md text-base
                      leading-relaxed text-muted">
                LiteraWeave is an academic literature discovery
                platform built on OpenAlex. Explore publications
                across disciplines, discover emerging research
                and follow the ideas that interest you.
            </p>

            <p class="mt-4 max-w-md text-sm
                      leading-relaxed text-muted">
                Designed for researchers, students and the
                intellectually curious.
            </p>
        </div>

        <!-- Search and get started -->

        <div
            class="flex flex-col justify-between gap-16
                   lg:min-h-[22rem] lg:border-l
                   lg:border-line lg:pl-12"
        >
            <div>
                <label for="landing-search"
                       class="mb-3 block text-sm font-medium text-ink">
                    Find your next paper
                </label>

                <form method="GET" action="/" class="flex gap-3">
                    <input
                        id="landing-search"
                        type="search"
                        name="query"
                        placeholder="Search academic literature..."
                        required
                        class={inputClass}
                    />

                    <button type="submit" class={buttonClass}>
                        Search
                    </button>
                </form>
            </div>

            <div class="flex justify-end">
                <a
                    href={data.user ? '/dashboard' : '/signup'}
                    class="group relative inline-flex cursor-pointer
                           items-center gap-5 overflow-hidden
                           rounded-lg bg-primary px-7 py-4
                           text-base font-medium text-primary-ink
                           transition-all duration-300
                           hover:bg-primary-hover hover:shadow-lg
                           motion-safe:hover:-translate-y-1
                           motion-safe:active:scale-[0.98]"
                >
                    {data.user ? 'Open dashboard' : 'Get started'}

                    <span
                        aria-hidden="true"
                        class="text-xl transition-transform duration-300
                               motion-safe:group-hover:translate-x-1"
                    >
                        →
                    </span>
                </a>
            </div>
        </div>
    </section>
{:else}
    <section class="mx-auto min-h-[75vh] max-w-6xl px-6 py-8">
        <form method="GET" action="/" class="flex gap-3">
            <input
                type="search"
                name="query"
                value={data.query}
                aria-label="Search academic literature"
                required
                class={inputClass}
            />

            <button type="submit" class={buttonClass}>
                Search
            </button>
        </form>

        <!-- Search controls -->

        <div
            class="my-5 flex flex-wrap items-center
                   justify-between gap-4"
        >
            <SearchFilters
                query={data.query}
                sort={data.sort}
                yearFrom={data.yearFrom}
                yearTo={data.yearTo}
                openAccess={data.openAccess}
                allowSort={Boolean(data.user)}
            />

            <div class="flex overflow-hidden rounded-md
                        border border-control">
                <button
                    type="button"
                    aria-pressed={view === 'list'}
                    onclick={() => view = 'list'}
                    class={[
                        'cursor-pointer px-3 py-2 text-xs transition-colors hover:bg-hover',
                        view === 'list' && 'bg-selected text-selected-ink'
                    ]}
                >
                    List
                </button>

                <button
                    type="button"
                    aria-pressed={view === 'grid'}
                    onclick={() => view = 'grid'}
                    class={[
                        'cursor-pointer px-3 py-2 text-xs transition-colors hover:bg-hover',
                        view === 'grid' && 'bg-selected text-selected-ink'
                    ]}
                >
                    Grid
                </button>
            </div>
        </div>

        <div
            class="flex flex-wrap justify-between gap-3
                   border-t border-line py-4 text-xs text-muted"
        >
            <p>
                {data.total.toLocaleString()} publications found

                {#if data.previewLimited}
                    · Top 100 available
                {/if}
            </p>

            {#if data.totalPages > 0}
                <p>Page {data.page} of {data.totalPages}</p>
            {/if}
        </div>

        {#if navigating.to}
            <p role="status" class="py-3 text-sm text-muted">
                Loading publications...
            </p>
        {/if}

        {#if data.error}
            <p role="alert" class="py-10 text-sm text-ink">
                {data.error}
            </p>
        {:else if data.papers.length === 0}
            <p class="py-10 text-sm text-muted">
                No publications found.
            </p>
        {:else}
            <!-- Only this container changes with list/grid -->

            <div
                id="search-results"
                class={[
                    'mt-3',
                    view === 'grid'
                        ? 'grid grid-cols-1 gap-5 md:grid-cols-2'
                        : 'divide-y divide-line'
                ]}
            >
                {#each data.papers as paper (paper.id)}
                    <div
                        class={[
                            view === 'grid'
                                ? 'rounded-lg border border-line p-5'
                                : 'py-6'
                        ]}
                    >
                        <PaperCard {paper} />
                    </div>
                {/each}
            </div>

            <!-- Pagination -->

            {#if data.totalPages > 1}
                <nav
                    aria-label="Search result pages"
                    class="mt-8 flex flex-wrap items-center
                           justify-center gap-2"
                >
                    {#if data.page > 1}
                        <a
                            href={pageHref(data.page - 1)}
                            data-sveltekit-preload-data="false"
                            class="rounded-md border border-control
                                   px-3 py-2 text-xs hover:bg-hover"
                        >
                            Previous
                        </a>
                    {/if}

                    {#each pageNumbers as number}
                        <a
                            href={pageHref(number)}
                            aria-current={data.page === number ? 'page' : undefined}
                            data-sveltekit-preload-data="false"
                            class={[
                                'rounded-md border border-control px-3 py-2 text-xs transition-colors hover:bg-hover',
                                data.page === number && 'bg-selected text-selected-ink'
                            ]}
                        >
                            {number}
                        </a>
                    {/each}

                    {#if data.page < data.totalPages}
                        <a
                            href={pageHref(data.page + 1)}
                            data-sveltekit-preload-data="false"
                            class="rounded-md border border-control
                                   px-3 py-2 text-xs hover:bg-hover"
                        >
                            Next
                        </a>
                    {/if}
                </nav>
            {/if}

            <!-- Guest notice -->

            {#if !data.user}
                <aside
                    class="mt-12 rounded-lg border border-line
                           bg-hover px-6 py-8 text-center"
                >
                    <h2 class="font-serif text-2xl text-ink">
                        Make more of your research.
                    </h2>

                    <p class="mx-auto mt-3 max-w-lg text-sm
                              leading-relaxed text-muted">
                        Create a free account to see more results
                        and use free management tools.
                    </p>

                    <p class="mt-2 text-xs text-muted">
                        Bookmarks and custom folders are coming soon.
                    </p>

                    <a
                        href="/signup"
                        class="group mt-5 inline-flex cursor-pointer
                               items-center gap-3 rounded-lg
                               bg-primary px-6 py-3 text-sm
                               font-medium text-primary-ink
                               transition-colors hover:bg-primary-hover"
                    >
                        Get started

                        <span
                            aria-hidden="true"
                            class="transition-transform
                                   motion-safe:group-hover:translate-x-1"
                        >
                            →
                        </span>
                    </a>
                </aside>
            {/if}
        {/if}
    </section>
{/if}
