<script>
	import { navigating } from '$app/state';
	import PaperCard from '#lib/components/PaperCard.svelte';
	import SearchFilters from '#lib/components/SearchFilters.svelte';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	let view = $state('list');

	let loading = $derived(navigating.to !== null);

	let pageNumbers = $derived(
		Array.from(
			{ length: Math.min(5, data.totalPages) },
			(_, i) => Math.max(1, Math.min(data.page - 2, data.totalPages - 4)) + i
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
		{data.query ? `${data.query} — LiteraWeave` : 'LiteraWeave'}
	</title>

	<meta
		name="description"
		content="An independent interface for discovering and exploring academic literature."
	/>
</svelte:head>

{#snippet searchForm()}
	<form method="GET" class="flex gap-2">
		<input
			type="search"
			name="query"
			value={data.query}
			placeholder="Search papers, topics or keywords"
			aria-label="Search academic literature"
			required
			class="min-w-0 flex-1 rounded-md border border-line
                   bg-surface px-4 py-3 text-sm text-ink
                   placeholder:text-muted focus:border-accent
                   focus:ring-0"
		/>

		<button
			type="submit"
			disabled={loading}
			class="rounded-md bg-primary px-5 py-3 text-sm
                   font-medium text-primary-ink transition-colors
                   hover:bg-primary-hover disabled:opacity-50"
		>
			{loading ? 'Searching…' : 'Search'}
		</button>
	</form>
{/snippet}

<main>
	{#if !data.query}
		<!-- Landing page -->

		<section class="mx-auto max-w-3xl px-6 pt-28 pb-32 sm:pt-40">
			<h1 class="font-serif text-5xl tracking-tight text-ink sm:text-7xl">LiteraWeave</h1>

			<p class="mt-5 max-w-xl font-paper text-xl leading-relaxed text-muted">
				An independent research discovery tool for finding academic publications, exploring
				scholarly literature and following connections between papers and their authors.
			</p>

			<div class="mt-9">
				{@render searchForm()}
			</div>

			<p class="mt-4 text-xs text-muted">
				Scholarly data supplied by
				<a
					href="https://openalex.org"
					target="_blank"
					rel="noopener noreferrer"
					class="text-accent underline underline-offset-2"
				>
					OpenAlex
				</a>.
			</p>
		</section>
	{:else}
		<!-- Search results page -->

		<section class="mx-auto max-w-6xl px-6 pt-10 pb-16">
			{@render searchForm()}

			<!-- Filters and layout controls -->

			<div
				class="mt-6 flex flex-wrap items-center justify-between
                        gap-3 border-b border-line pb-4"
			>
				<SearchFilters
					query={data.query}
					sort={data.sort}
					yearFrom={data.yearFrom}
					yearTo={data.yearTo}
					openAccess={data.openAccess}
				/>

				<div
					role="group"
					aria-label="Results layout"
					class="flex overflow-hidden rounded-md border border-line"
				>
					<button
						type="button"
						onclick={() => (view = 'list')}
						aria-pressed={view === 'list'}
						class="px-3 py-2 text-xs transition-colors"
						class:bg-selected={view === 'list'}
						class:text-selected-ink={view === 'list'}
						class:text-muted={view !== 'list'}
					>
						List
					</button>

					<button
						type="button"
						onclick={() => (view = 'grid')}
						aria-pressed={view === 'grid'}
						class="border-l border-line px-3 py-2
                               text-xs transition-colors"
						class:bg-selected={view === 'grid'}
						class:text-selected-ink={view === 'grid'}
						class:text-muted={view !== 'grid'}
					>
						Grid
					</button>
				</div>
			</div>

			<!-- Search result states -->

			{#if loading}
				<p role="status" class="py-10 text-sm text-muted">Retrieving publications…</p>
			{:else if data.error}
				<p role="alert" class="my-6 border-l-2 border-primary px-4 py-3 text-sm text-ink">
					{data.error}
				</p>
			{:else if data.papers.length > 0}
				<div
					class="flex flex-wrap justify-between gap-2 py-5
                            text-xs text-muted"
				>
					<span>
						{data.total.toLocaleString()} publications found
					</span>

					<span>
						Page {data.page} of {data.totalPages}
					</span>
				</div>

				<!-- Results container -->

				<div
					id="search-results"
					class={view === 'grid' ? 'grid grid-cols-1 gap-4 md:grid-cols-2' : 'flex flex-col'}
				>
					{#each data.papers as paper (paper.id)}
						<div
							class={view === 'grid'
								? 'min-w-0 rounded-md border border-line bg-surface px-5 [&>article]:border-b-0'
								: 'min-w-0'}
						>
							<PaperCard {paper} />
						</div>
					{/each}
				</div>
			{:else}
				<p class="py-10 text-sm text-muted">
					No matching publications. Try a different query or adjust your filters.
				</p>
			{/if}

			<!-- Pagination -->

			{#if !loading && !data.error && data.totalPages > 1}
				<nav
					aria-label="Search pagination"
					data-sveltekit-preload-data="off"
					class="mt-10 flex flex-wrap items-center justify-center gap-1"
				>
					{#if data.page > 1}
						<a
							href={pageHref(Math.min(data.page - 1, data.totalPages))}
							class="rounded-md px-3 py-2 text-sm
                                   text-muted transition-colors
                                   hover:bg-hover hover:text-ink"
						>
							← Previous
						</a>
					{/if}

					{#each pageNumbers as number (number)}
						<a
							href={pageHref(number)}
							aria-current={data.page === number ? 'page' : undefined}
							class="rounded-md px-3 py-2 text-sm
                                   transition-colors"
							class:bg-selected={data.page === number}
							class:text-selected-ink={data.page === number}
							class:text-muted={data.page !== number}
						>
							{number}
						</a>
					{/each}

					{#if data.page < data.totalPages}
						<a
							href={pageHref(data.page + 1)}
							class="rounded-md px-3 py-2 text-sm
                                   text-muted transition-colors
                                   hover:bg-hover hover:text-ink"
						>
							Next →
						</a>
					{/if}
				</nav>

				{#if data.total > 10000}
					<p class="mt-5 text-center text-xs text-muted">
						The first 10,000 results are accessible. Use filters to narrow your search.
					</p>
				{/if}
			{/if}
		</section>
	{/if}
</main>
