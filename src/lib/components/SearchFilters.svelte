<script>
    /** @type {{ query: string, sort: string, yearFrom: string, yearTo: string, openAccess: boolean }} */
    let { query, sort, yearFrom, yearTo, openAccess } = $props();

    let panel = $state('');

    const sortOptions = [
        { value: 'relevance', label: 'Relevance' },
        { value: 'newest', label: 'Newest first' },
        { value: 'oldest', label: 'Oldest first' },
        { value: 'citations', label: 'Most cited' }
    ];

    let sortLabel = $derived(
        sortOptions.find((option) => option.value === sort)?.label
        ?? 'Relevance'
    );

    let activeFilters = $derived(
        Number(Boolean(yearFrom || yearTo)) + Number(openAccess)
    );

    /** @param {string} name */
    function togglePanel(name) {
        panel = panel === name ? '' : name;
    }
</script>

<div class="relative">
    <div class="flex flex-wrap gap-2">
        <button
            type="button"
            onclick={() => togglePanel('filters')}
            aria-expanded={panel === 'filters'}
            class="rounded-lg border border-stone-300 bg-white px-4 py-2
                   text-sm font-medium transition hover:bg-stone-100"
        >
            Filters
            {#if activeFilters}
                <span class="ml-1 text-indigo-600">({activeFilters})</span>
            {/if}
        </button>

        <button
            type="button"
            onclick={() => togglePanel('sort')}
            aria-expanded={panel === 'sort'}
            class="rounded-lg border border-stone-300 bg-white px-4 py-2
                   text-sm font-medium transition hover:bg-stone-100"
        >
            Sort: {sortLabel} ▾
        </button>
    </div>

    {#if panel === 'filters'}
        <form
            method="GET"
            class="mt-3 max-w-lg space-y-5 rounded-xl border
                   border-stone-200 bg-white p-5 shadow-sm"
        >
            <input type="hidden" name="query" value={query} />
            <input type="hidden" name="sort" value={sort} />

            <fieldset>
                <legend class="mb-3 text-sm font-semibold">
                    Publication year
                </legend>

                <div class="grid grid-cols-2 gap-3">
                    <label class="text-xs text-stone-500">
                        From
                        <input
                            type="number"
                            name="yearFrom"
                            value={yearFrom}
                            min="1000"
                            max={new Date().getFullYear()}
                            placeholder="Any year"
                            class="mt-1 w-full rounded-lg border-stone-300 text-sm"
                        />
                    </label>

                    <label class="text-xs text-stone-500">
                        To
                        <input
                            type="number"
                            name="yearTo"
                            value={yearTo}
                            min="1000"
                            max={new Date().getFullYear()}
                            placeholder="Any year"
                            class="mt-1 w-full rounded-lg border-stone-300 text-sm"
                        />
                    </label>
                </div>
            </fieldset>

            <label class="flex items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    name="openAccess"
                    value="true"
                    checked={openAccess}
                    class="rounded border-stone-300 text-indigo-600"
                />
                Open-access publications only
            </label>

            <div class="flex items-center justify-between border-t border-stone-100 pt-4">
                <a
                    href={`?${new URLSearchParams({ query, sort })}`}
                    class="text-sm text-stone-500 hover:text-stone-900"
                >
                    Reset filters
                </a>

                <button
                    type="submit"
                    class="rounded-lg bg-stone-900 px-4 py-2 text-sm text-white
                           transition hover:bg-stone-700"
                >
                    Apply filters
                </button>
            </div>
        </form>

    {:else if panel === 'sort'}
        <form
            method="GET"
            class="mt-3 flex max-w-xs flex-col rounded-xl border
                   border-stone-200 bg-white p-1 shadow-sm"
        >
            <input type="hidden" name="query" value={query} />
            <input type="hidden" name="yearFrom" value={yearFrom} />
            <input type="hidden" name="yearTo" value={yearTo} />
            <input type="hidden" name="openAccess" value={String(openAccess)} />

            {#each sortOptions as option}
                <button
                    type="submit"
                    name="sort"
                    value={option.value}
                    class="flex items-center justify-between rounded-lg
                           px-4 py-2.5 text-left text-sm hover:bg-stone-100"
                    class:text-indigo-600={sort === option.value}
                >
                    {option.label}

                    {#if sort === option.value}
                        <span>✓</span>
                    {/if}
                </button>
            {/each}
        </form>
    {/if}
</div>