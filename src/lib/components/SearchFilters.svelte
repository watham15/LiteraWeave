<script>
	import { afterNavigate } from '$app/navigation';

	/** @type {{ query: string, sort: string, yearFrom: string, yearTo: string, openAccess: boolean }} */
	let { query, sort, yearFrom, yearTo, openAccess } = $props();

	let panel = $state('');

	/** @type {HTMLDivElement | undefined} */
	let controls = $state();

	const sortOptions = [
		{ value: 'relevance', label: 'Relevance' },
		{ value: 'newest', label: 'Newest first' },
		{ value: 'oldest', label: 'Oldest first' },
		{ value: 'citations', label: 'Most cited' },
		{ value: 'citations_asc', label: 'Least cited' }
	];

	let sortLabel = $derived(
		sortOptions.find((option) => option.value === sort)?.label ?? 'Relevance'
	);

	let activeFilters = $derived(Number(Boolean(yearFrom || yearTo)) + Number(openAccess));

	/** @param {string} name */
	function togglePanel(name) {
		panel = panel === name ? '' : name;
	}

	/** @param {MouseEvent} event */
	function handleOutsideClick(event) {
		if (event.target instanceof Node && !controls?.contains(event.target)) {
			panel = '';
		}
	}

	afterNavigate(() => {
		panel = '';
	});
</script>

<svelte:window
	onclick={handleOutsideClick}
	onkeydown={(event) => {
		if (event.key === 'Escape') panel = '';
	}}
/>

<div
	bind:this={controls}
	class="relative flex flex-wrap items-center gap-2"
	data-sveltekit-preload-data="off"
>
	<button
		type="button"
		onclick={() => togglePanel('filters')}
		aria-expanded={panel === 'filters'}
		class="rounded-md border border-line px-3 py-2 text-sm
               text-ink transition-colors hover:bg-hover"
		class:bg-selected={panel === 'filters'}
	>
		Filters {activeFilters ? `(${activeFilters})` : ''}
	</button>

	<button
		type="button"
		onclick={() => togglePanel('sort')}
		aria-expanded={panel === 'sort'}
		class="rounded-md border border-line px-3 py-2 text-sm
               text-ink transition-colors hover:bg-hover"
		class:bg-selected={panel === 'sort'}
	>
		Sort: {sortLabel} ▾
	</button>

	{#if panel === 'filters'}
		<form
			method="GET"
			class="absolute top-full left-0 z-40 mt-2 w-[22rem]
                   max-w-[calc(100vw_-_3rem)] space-y-5 rounded-md
                   border border-line bg-surface p-5 shadow-md"
		>
			<input type="hidden" name="query" value={query} />
			<input type="hidden" name="sort" value={sort} />

			<fieldset>
				<legend class="mb-3 text-sm font-medium text-ink"> Publication year </legend>

				<div class="grid grid-cols-2 gap-3">
					<label class="text-xs text-muted">
						From

						<input
							type="number"
							name="yearFrom"
							value={yearFrom ? Number(yearFrom) : undefined}
							placeholder="Any"
							min="1000"
							max={new Date().getFullYear()}
							class="mt-1 w-full rounded-md border-control
                                   bg-surface text-sm text-ink
                                   placeholder:text-muted focus:border-accent
                                   focus:ring-0"
						/>
					</label>

					<label class="text-xs text-muted">
						To

						<input
							type="number"
							name="yearTo"
							value={yearTo ? Number(yearTo) : undefined}
							placeholder="Any"
							min="1000"
							max={new Date().getFullYear()}
							class="mt-1 w-full rounded-md border-control
                                   bg-surface text-sm text-ink
                                   placeholder:text-muted focus:border-accent
                                   focus:ring-0"
						/>
					</label>
				</div>
			</fieldset>

			<label class="flex items-center gap-2 text-sm text-ink">
				<input
					type="checkbox"
					name="openAccess"
					value="true"
					checked={openAccess}
					class="rounded-sm border-control text-accent focus:ring-accent"
				/>

				Open access only
			</label>

			<div class="flex items-center justify-between border-t border-line pt-4">
				<a
					href={`?${new URLSearchParams({ query, sort })}`}
					class="text-sm text-muted hover:text-ink hover:underline"
				>
					Reset
				</a>

				<button
					type="submit"
					class="rounded-md bg-primary px-4 py-2 text-sm
                           font-medium text-primary-ink transition-colors
                           hover:bg-primary-hover"
				>
					Apply filters
				</button>
			</div>
		</form>
	{:else if panel === 'sort'}
		<form
			method="GET"
			class="absolute top-full left-0 z-40 mt-2 flex w-52
                   flex-col rounded-md border border-line
                   bg-surface p-1 shadow-md"
		>
			<input type="hidden" name="query" value={query} />
			<input type="hidden" name="yearFrom" value={yearFrom} />
			<input type="hidden" name="yearTo" value={yearTo} />
			<input type="hidden" name="openAccess" value={String(openAccess)} />

			{#each sortOptions as option (option.value)}
				<button
					type="submit"
					name="sort"
					value={option.value}
					class="flex items-center justify-between rounded-sm
                           px-3 py-2.5 text-left text-sm text-ink
                           transition-colors hover:bg-hover"
					class:bg-selected={sort === option.value}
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
