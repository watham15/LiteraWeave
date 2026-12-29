<script>
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Quote from '@lucide/svelte/icons/quote';

	import PublicationModal from '#lib/components/PublicationModal.svelte';
	import { reconstructAbstract } from '#lib/utils/abstract.js';
	import { safeLink } from '#lib/utils/citations.js';

	/** @type {{ paper: any }} */
	let { paper } = $props();

	let expanded = $state(false);
	let modalOpen = $state(false);

	let abstract = $derived(reconstructAbstract(paper.abstract_inverted_index));

	let authors = $derived(
		(paper.authorships ?? [])
			.slice(0, 5)
			.map((/** @type {any} */ item) => item.author?.display_name)
			.filter(Boolean)
			.join(', ')
	);

	let publicationType = $derived(
		typeof paper.type === 'string' ? paper.type.replaceAll('-', ' ') : ''
	);

	let doiUrl = $derived(safeLink(paper.doi));

	let originalUrl = $derived(safeLink(paper.primary_location?.landing_page_url) ?? doiUrl);

	let fullTextUrl = $derived(safeLink(paper.open_access?.oa_url));

	let truncated = $derived(abstract.length > 320);

	let abstractPreview = $derived(
		expanded || !truncated ? abstract : abstract.slice(0, 320).replace(/\s+\S*$/, '') + '…'
	);
</script>

<article class="min-w-0">
	<!-- Publication information -->

	<div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted">
		<span>
			{paper.publication_year ?? 'Unknown year'}
		</span>

		{#if publicationType}
			<span aria-hidden="true">·</span>

			<span class="capitalize">
				{publicationType}
			</span>
		{/if}

		{#if paper.open_access?.is_oa}
			<span
				class="rounded-md border border-emerald-600/40
                       bg-emerald-50 px-2 py-0.5
                       text-xs text-emerald-700"
			>
				Open access
			</span>
		{/if}
	</div>

	<!-- Publication title -->

	<div class="mt-3 flex items-start gap-3">
		<h2 class="min-w-0 font-paper text-2xl leading-snug font-semibold text-ink">
			<button
				type="button"
				onclick={() => (modalOpen = true)}
				aria-haspopup="dialog"
				title="View publication details"
				class="cursor-pointer text-left underline-offset-4 transition-colors
       hover:text-accent hover:underline
       focus-visible:text-accent focus-visible:underline focus-visible:outline-hidden"
			>
				{paper.title ?? paper.display_name ?? 'Untitled publication'}
			</button>
		</h2>

		{#if originalUrl}
			<a
				href={originalUrl}
				target="_blank"
				rel="noopener noreferrer"
				title="Open original publication"
				aria-label="Open original publication in a new tab"
				class="action-control mt-1 shrink-0
                       cursor-pointer rounded-md p-1.5
                       text-muted hover:bg-hover hover:text-ink"
			>
				<ExternalLink size={17} />
			</a>
		{/if}
	</div>

	<!-- Authors -->

	{#if authors}
		<p class="mt-2 text-sm leading-relaxed text-muted">
			{authors}{#if paper.authorships?.length > 5}, et al.{/if}
		</p>
	{/if}

	<!-- Publication source -->

	{#if paper.primary_location?.source?.display_name}
		<p class="mt-1 font-paper text-base text-muted italic">
			{paper.primary_location.source.display_name}
		</p>
	{/if}

	<!-- Abstract -->

	{#if abstract}
		<p class="mt-4 font-paper text-base leading-relaxed text-ink">
			{abstractPreview}
		</p>

		{#if truncated}
			<button
				type="button"
				onclick={() => (expanded = !expanded)}
				aria-expanded={expanded}
				class="mt-2 cursor-pointer text-xs font-medium
                       text-accent underline-offset-4
                       transition-colors hover:underline"
			>
				{expanded ? 'Show less' : 'Read abstract'}
			</button>
		{/if}
	{/if}

	<!-- Publication actions -->

	<div
		class="mt-5 flex flex-wrap items-center
               gap-x-5 gap-y-3 text-xs text-muted"
	>
		{#if typeof paper.cited_by_count === 'number'}
			<span class="tabular-nums">
				{paper.cited_by_count.toLocaleString()} citations
			</span>
		{/if}

		{#if doiUrl}
			<a
				href={doiUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="cursor-pointer text-accent
                       underline-offset-4 hover:underline"
			>
				DOI
			</a>
		{/if}

		{#if fullTextUrl}
			<a
				href={fullTextUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex cursor-pointer items-center
                       gap-1.5 font-medium text-accent
                       underline-offset-4 hover:underline"
			>
				Full text
				<ExternalLink size={12} />
			</a>
		{/if}

		<button
			type="button"
			onclick={() => (modalOpen = true)}
			aria-haspopup="dialog"
			class="action-control inline-flex cursor-pointer
                   items-center gap-1.5 rounded-md
                   border border-line px-2.5 py-1.5
                   text-ink hover:bg-hover"
		>
			<Quote size={14} />
			Details & cite
		</button>
	</div>
</article>

{#if modalOpen}
	<PublicationModal {paper} onClose={() => (modalOpen = false)} />
{/if}
