<script>
	import { navigating } from '$app/state';

	import PaperCard from '#lib/components/PaperCard.svelte';
	import SearchFilters from '#lib/components/SearchFilters.svelte';
	import LibraryActions from '#lib/components/LibraryActions.svelte';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	let view = $state('list');

	const loadingMessages = [
		'Searching the literature...',
		'Scouring academic archives...',
		'Exploring the research landscape...',
		'Finding relevant publications...',
		'Gathering the literature...',
		'Tracing scholarly connections...',
		'Consulting the index...'
	];

	let loadingMessage = $state(loadingMessages[0]);

	let pendingQuery = $derived(
		navigating.to?.url.pathname === '/'
			? (navigating.to.url.searchParams.get('query')?.trim() ?? '')
			: ''
	);

	let searching = $derived(Boolean(pendingQuery));

	$effect(() => {
		if (pendingQuery) {
			loadingMessage = loadingMessages[Math.floor(Math.random() * loadingMessages.length)];
		}
	});

	let pageNumbers = $derived.by(() => {
		const start = Math.max(1, Math.min(data.page - 2, data.totalPages - 4));

		const end = Math.min(data.totalPages, start + 4);

		return Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index);
	});

	/** @param {number} page */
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
		'action-control cursor-pointer rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-ink transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60';

	const resultsClass = $derived([
		'mt-3',
		view === 'grid' ? 'grid grid-cols-1 gap-5 md:grid-cols-2' : 'divide-y divide-line'
	]);
</script>

<svelte:head>
	<title>
		{data.query ? `${data.query} — LiteraWeave` : 'LiteraWeave'}
	</title>
</svelte:head>

<!-- Reusable loading skeleton -->

{#snippet searchSkeleton()}
	<div aria-hidden="true" class={resultsClass}>
		{#each Array.from({ length: view === 'grid' ? 4 : 3 }) as _, index (index)}
			<div
				class={[
					'space-y-4 motion-safe:animate-pulse',
					view === 'grid' ? 'rounded-lg border border-line p-5' : 'py-6'
				]}
				style:animation-delay={`${index * 120}ms`}
			>
				<div class="flex items-center gap-3">
					<div class="h-3 w-10 rounded bg-selected"></div>
					<div class="h-3 w-20 rounded bg-hover"></div>
				</div>

				<div class="space-y-2">
					<div class="h-6 w-11/12 rounded bg-selected/70"></div>
					<div class="h-6 w-3/5 rounded bg-selected/70"></div>
				</div>

				<div class="h-3 w-2/3 rounded bg-hover"></div>

				<div class="h-3 w-1/3 rounded bg-hover"></div>

				<div class="space-y-2 pt-2">
					<div class="h-3 w-full rounded bg-hover"></div>
					<div class="h-3 w-11/12 rounded bg-hover"></div>
					<div class="h-3 w-4/5 rounded bg-hover"></div>
				</div>

				<div class="flex gap-4 pt-2">
					<div class="h-3 w-16 rounded bg-selected/60"></div>
					<div class="h-3 w-10 rounded bg-selected/60"></div>
					<div class="h-3 w-14 rounded bg-selected/60"></div>
				</div>
			</div>
		{/each}
	</div>
{/snippet}

{#if !data.query && !searching}
	<!-- Landing page -->

	<section
		class="mx-auto grid min-h-[75vh] max-w-6xl
               grid-cols-1 items-center gap-12
               px-6 py-16 lg:grid-cols-2 lg:gap-20"
	>
		<div>
			<h1
				class="font-serif text-5xl leading-tight
                       tracking-tight text-ink md:text-6xl"
			>
				A quieter space for academic discovery.
			</h1>

			<p class="mt-6 max-w-md text-base leading-relaxed text-muted">
				LiteraWeave is an academic literature discovery platform built on OpenAlex. Explore
				publications across disciplines, discover emerging research and follow the ideas that
				interest you.
			</p>

			<p class="mt-4 max-w-md text-sm leading-relaxed text-muted">
				Designed for researchers, students and the intellectually curious.
			</p>
		</div>

		<div
			class="flex flex-col justify-between gap-16
                   lg:min-h-[22rem] lg:border-l
                   lg:border-line lg:pl-12"
		>
			<div>
				<label for="landing-search" class="mb-3 block text-sm font-medium text-ink">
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

					<button type="submit" class={buttonClass}> Search </button>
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
	<!-- Search results page -->

	<section class="mx-auto min-h-[75vh] max-w-6xl px-6 py-8">
		<form method="GET" action="/" class="flex gap-3">
			<input
				type="search"
				name="query"
				value={pendingQuery || data.query}
				aria-label="Search academic literature"
				required
				class={inputClass}
			/>

			<button type="submit" disabled={searching} class={buttonClass}>
				{searching ? 'Searching...' : 'Search'}
			</button>
		</form>

		<!-- Search controls -->

		{#if data.query}
			<div class="my-5 flex flex-wrap items-center justify-between gap-4">
				<SearchFilters
					query={data.query}
					sort={data.sort}
					yearFrom={data.yearFrom}
					yearTo={data.yearTo}
					openAccess={data.openAccess}
					allowSort={Boolean(data.user)}
				/>

				<div class="flex overflow-hidden rounded-md border border-control">
					<button
						type="button"
						aria-pressed={view === 'list'}
						onclick={() => (view = 'list')}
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
						onclick={() => (view = 'grid')}
						class={[
							'cursor-pointer px-3 py-2 text-xs transition-colors hover:bg-hover',
							view === 'grid' && 'bg-selected text-selected-ink'
						]}
					>
						Grid
					</button>
				</div>
			</div>
		{/if}

		{#if searching}
			<!-- Loading state -->

			<div class="mt-5 border-t border-line py-4">
				<div role="status" aria-live="polite" class="flex items-center gap-3 text-sm text-muted">
					<span
						aria-hidden="true"
						class="size-2 rounded-full bg-primary
                               motion-safe:animate-pulse"
					></span>

					{loadingMessage}
				</div>

				{@render searchSkeleton()}
			</div>
		{:else}
			<!-- Results summary -->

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

			{#if data.error}
				<p role="alert" class="py-10 text-sm text-ink">
					{data.error}
				</p>
			{:else if data.papers.length === 0}
				<p class="py-10 text-sm text-muted">No publications found.</p>
			{:else}
				<!-- Publication list -->

				<div id="search-results" class={resultsClass}>
					{#each data.papers as paper (paper.id)}
						<div class={[view === 'grid' ? 'rounded-lg border border-line p-5' : 'py-6']}>
							<PaperCard {paper} />

							{#if data.user && !data.libraryError}
								<div class="mt-4 border-t border-line pt-3">
									<LibraryActions
										workId={paper.id}
										initialBookmarked={data.bookmarkedIds.includes(paper.id)}
									/>
								</div>
							{/if}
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
								class="action-control cursor-pointer rounded-md
                                       border border-control px-3 py-2
                                       text-xs hover:bg-hover"
							>
								Previous
							</a>
						{/if}

						{#each pageNumbers as number (number)}
							<a
								href={pageHref(number)}
								aria-current={data.page === number ? 'page' : undefined}
								data-sveltekit-preload-data="false"
								class={[
									'action-control cursor-pointer rounded-md border border-control px-3 py-2 text-xs transition-colors hover:bg-hover',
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
								class="action-control cursor-pointer rounded-md
                                       border border-control px-3 py-2
                                       text-xs hover:bg-hover"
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
						<h2 class="font-serif text-2xl text-ink">Make more of your research.</h2>

						<p
							class="mx-auto mt-3 max-w-lg text-sm
                                   leading-relaxed text-muted"
						>
							Create a free account to see more results and use free management tools.
						</p>

						<p class="mt-2 text-xs text-muted">
							Save publications, create custom folders and organize your research with personal
							tags.
						</p>

						<a
							href="/signup"
							class="action-control group mt-5 inline-flex
                                   cursor-pointer items-center gap-3
                                   rounded-lg bg-primary px-6 py-3
                                   text-sm font-medium text-primary-ink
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
		{/if}
	</section>
{/if}
