<script>
    import { afterNavigate } from '$app/navigation';

    /** @type {{
     *   query: string,
     *   sort: string,
     *   yearFrom: string,
     *   yearTo: string,
     *   openAccess: boolean,
     *   allowSort?: boolean
     * }} */
    let {
        query,
        sort,
        yearFrom,
        yearTo,
        openAccess,
        allowSort = true
    } = $props();

    /** @type {'filters' | 'sort' | null} */
    let panel = $state(null);

    /** @type {HTMLDivElement | undefined} */
    let container;

    const sortOptions = [
        { value: 'relevance', label: 'Relevance' },
        { value: 'newest', label: 'Newest first' },
        { value: 'oldest', label: 'Oldest first' },
        { value: 'citations', label: 'Most cited' },
        { value: 'citations_asc', label: 'Least cited' }
    ];

    let selectedSort = $derived(
        sortOptions.find((option) => option.value === sort)?.label
        ?? 'Relevance'
    );

    afterNavigate(() => {
        panel = null;
    });

    const buttonClass =
        'cursor-pointer rounded-md border border-control px-3 py-2 text-sm text-ink transition-colors hover:bg-hover';

    const panelClass =
        'absolute left-0 top-full z-30 mt-2 min-w-56 rounded-lg border border-control bg-surface p-4 shadow-lg';
</script>

<svelte:window
    onclick={(event) => {
        if (
            event.target instanceof Node &&
            !container?.contains(event.target)
        ) {
            panel = null;
        }
    }}
    onkeydown={(event) => {
        if (event.key === 'Escape') {
            panel = null;
        }
    }}
/>

<div bind:this={container} class="flex items-center gap-2">
    <div class="relative">
        <button
            type="button"
            aria-expanded={panel === 'filters'}
            onclick={() => panel = panel === 'filters' ? null : 'filters'}
            class={[
                buttonClass,
                panel === 'filters' && 'bg-selected'
            ]}
        >
            Filters
        </button>

        {#if panel === 'filters'}
            <form method="GET" action="/" class={panelClass}>
                <input type="hidden" name="query" value={query} />
                <input type="hidden" name="sort" value={sort} />

                <div class="space-y-4">
                    <label class="block text-xs text-muted">
                        From year

                        <input
                            type="text"
                            name="yearFrom"
                            inputmode="numeric"
                            pattern="[0-9]{4}"
                            placeholder="2000"
                            value={yearFrom}
                            class="mt-1 block w-full rounded-md
                                   border border-control bg-surface
                                   px-3 py-2 text-sm text-ink"
                        />
                    </label>

                    <label class="block text-xs text-muted">
                        To year

                        <input
                            type="text"
                            name="yearTo"
                            inputmode="numeric"
                            pattern="[0-9]{4}"
                            placeholder="2026"
                            value={yearTo}
                            class="mt-1 block w-full rounded-md
                                   border border-control bg-surface
                                   px-3 py-2 text-sm text-ink"
                        />
                    </label>

                    <label class="flex cursor-pointer items-center
                                  gap-2 text-sm text-ink">
                        <input
                            type="checkbox"
                            name="openAccess"
                            value="true"
                            checked={openAccess}
                        />

                        Open access only
                    </label>

                    <div class="flex justify-between gap-3 border-t
                                border-line pt-4">
                        <a
                            href={'/?' + new URLSearchParams({ query, sort })}
                            class="self-center text-xs text-muted underline"
                        >
                            Reset
                        </a>

                        <button
                            type="submit"
                            class="cursor-pointer rounded-md bg-primary
                                   px-4 py-2 text-sm text-primary-ink
                                   hover:bg-primary-hover"
                        >
                            Apply
                        </button>
                    </div>
                </div>
            </form>
        {/if}
    </div>

    {#if allowSort}
        <div class="relative">
            <button
                type="button"
                aria-expanded={panel === 'sort'}
                onclick={() => panel = panel === 'sort' ? null : 'sort'}
                class={[
                    buttonClass,
                    panel === 'sort' && 'bg-selected'
                ]}
            >
                Sort: {selectedSort} ▾
            </button>

            {#if panel === 'sort'}
                <form method="GET" action="/" class={panelClass}>
                    <input type="hidden" name="query" value={query} />
                    <input type="hidden" name="yearFrom" value={yearFrom} />
                    <input type="hidden" name="yearTo" value={yearTo} />

                    {#if openAccess}
                        <input type="hidden" name="openAccess" value="true" />
                    {/if}

                    {#each sortOptions as option}
                        <button
                            type="submit"
                            name="sort"
                            value={option.value}
                            class={[
                                'block w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm hover:bg-hover',
                                sort === option.value && 'bg-selected'
                            ]}
                        >
                            {option.label}
                        </button>
                    {/each}
                </form>
            {/if}
        </div>
    {:else}
        <span class="text-xs text-muted">
            Sorted by relevance
        </span>
    {/if}
</div>
