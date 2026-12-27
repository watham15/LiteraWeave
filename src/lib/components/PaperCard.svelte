<script>
	import { reconstructAbstract } from '#lib/utils/abstract.js';

	/** @type {{ paper: any }} */
	let { paper } = $props();

	let expanded = $state(false);

	let abstract = $derived(reconstructAbstract(paper.abstract_inverted_index));

	let authors = $derived(
		(paper.authorships ?? [])
			.slice(0, 5)
			.map((/** @type {any} */ item) => item.author?.display_name)
			.filter(Boolean)
			.join(', ')
	);

	let truncated = $derived(abstract.length > 320);

	let abstractPreview = $derived(
		expanded || !truncated ? abstract : abstract.slice(0, 320).replace(/\s+\S*$/, '') + '…'
	);
</script>

<article class="border-b border-line py-6">
	<div class="flex flex-wrap items-center gap-3 text-xs text-muted">
		<span>{paper.publication_year ?? 'Unknown year'}</span>

		{#if paper.open_access?.is_oa}
			<span>· Open access</span>
		{/if}
	</div>

	<h2
		class="mt-2 font-paper text-2xl leading-snug
               font-semibold text-ink"
	>
		<a
			href={paper.doi || paper.id}
			target="_blank"
			rel="noopener noreferrer"
			class="underline-offset-4 transition-colors
                   hover:text-accent hover:underline"
		>
			{paper.title ?? 'Untitled paper'}
		</a>
	</h2>

	{#if authors}
		<p class="mt-2 text-sm leading-relaxed text-muted">
			{authors}

			{#if paper.authorships?.length > 5}
				<span> et al.</span>
			{/if}
		</p>
	{/if}

	{#if paper.primary_location?.source?.display_name}
		<p class="mt-1 font-paper text-base text-muted italic">
			{paper.primary_location.source.display_name}
		</p>
	{/if}

	{#if abstract}
		<p class="mt-4 font-paper text-base leading-relaxed text-ink">
			{abstractPreview}
		</p>

		{#if truncated}
			<button
				type="button"
				onclick={() => (expanded = !expanded)}
				aria-expanded={expanded}
				class="mt-2 text-xs font-medium text-accent
                       underline-offset-4 hover:underline"
			>
				{expanded ? 'Show less' : 'Read abstract'}
			</button>
		{/if}
	{/if}

	<div
		class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2
                text-xs text-muted"
	>
		{#if typeof paper.cited_by_count === 'number'}
			<span>
				{paper.cited_by_count.toLocaleString()} citations
			</span>
		{/if}

		{#if paper.doi}
			<a
				href={paper.doi}
				target="_blank"
				rel="noopener noreferrer"
				class="text-accent underline-offset-4 hover:underline"
			>
				DOI
			</a>
		{/if}

		{#if paper.open_access?.oa_url}
			<a
				href={paper.open_access.oa_url}
				target="_blank"
				rel="noopener noreferrer"
				class="font-medium text-accent underline-offset-4 hover:underline"
			>
				Full text ↗
			</a>
		{/if}
	</div>
</article>
