<script>
    /** @type {{ data: import('./$types').PageData }} */
    let { data } = $props();
</script>

<svelte:head>
    <title>Dashboard — LiteraWeave</title>
</svelte:head>

<section class="mx-auto min-h-[75vh] max-w-5xl px-6 py-16">
    <div class="flex flex-wrap items-center justify-between gap-5">
        <div>
            <h1 class="font-serif text-4xl text-ink">
                Your research workspace.
            </h1>

            <p class="mt-2 text-sm text-muted">
                Signed in as {data.user?.email}
            </p>
        </div>

        <form method="POST" action="?/logout">
            <button
                type="submit"
                class="cursor-pointer rounded-lg border
                       border-control px-4 py-2 text-sm
                       transition-colors hover:bg-hover"
            >
                Log out
            </button>
        </form>
    </div>

    <div class="mt-10 border-t border-line pt-10">
        <h2 class="font-serif text-2xl text-ink">
            Discover literature
        </h2>

        <form method="GET" action="/" class="mt-5 flex gap-3">
            <input
                type="search"
                name="query"
                placeholder="Search papers, topics, authors..."
                aria-label="Search academic literature"
                required
                class="min-w-0 flex-1 rounded-lg border
                       border-control bg-surface px-4 py-3
                       text-sm text-ink"
            />

            <button
                type="submit"
                class="cursor-pointer rounded-lg bg-primary
                       px-6 py-3 text-sm font-medium
                       text-primary-ink hover:bg-primary-hover"
            >
                Search
            </button>
        </form>
    </div>
</section>
