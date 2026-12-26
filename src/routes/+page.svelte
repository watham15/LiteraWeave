<script>
	import { navigating } from '$app/state';
	import PaperCard from '#lib/components/PaperCard.svelte';
	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	let loading = $derived(navigating.to !== null);
</script>

<svelte:head>
	<title>Scholar — Research Discovery</title>
	<meta name="description" content="Discover academic research and publications." />
</svelte:head>

<main class="min-h-screen bg-stone-50 text-stone-900">
	<header class="border-b border-stone-200 bg-white">
		<nav class="mx-auto flex max-w-6xl items-center px-6 py-5">
			<a href="/" class="text-xl font-bold tracking-tight"> scholar. </a>
		</nav>
	</header>

	<section class="mx-auto max-w-3xl px-6 pt-20 pb-12">
		<h1 class="text-center text-4xl font-semibold tracking-tight">Discover research.</h1>

		<p class="mt-3 text-center text-stone-500">
			Explore academic papers, publications and scholarly literature.
		</p>

		<form method="GET" class="mt-8 flex gap-2">
			<input
				type="search"
				name="query"
				value={data.query}
				placeholder="Search research papers..."
				aria-label="Search research papers"
				required
				class="w-full rounded-lg border border-stone-300 bg-white px-4 py-3
                       outline-none focus:border-stone-900 focus:ring-0"
			/>

			<button
				type="submit"
				disabled={loading}
				class="rounded-lg bg-stone-900 px-6 py-3 font-medium text-white
                       transition hover:bg-stone-700 disabled:opacity-50"
			>
				{loading ? 'Searching...' : 'Search'}
			</button>
		</form>
	</section>

	<section class="mx-auto max-w-4xl px-6 pb-16" aria-live="polite">
		{#if loading}
			<p class="text-center text-stone-500">Retrieving papers...</p>
		{:else if data.error}
			<p class="rounded-lg bg-red-50 p-4 text-red-700">
				{data.error}
			</p>
		{:else if data.papers.length > 0}
			<p class="mb-5 text-sm text-stone-500">
				{data.total.toLocaleString()} results for "{data.query}"
			</p>

			<div class="divide-y divide-stone-200">
				{#each data.papers as paper (paper.id)}
					<PaperCard {paper} />
				{/each}
			</div>
		{:else if data.query}
			<p class="text-center text-stone-500">No matching papers found.</p>
		{/if}
	</section>
</main>
