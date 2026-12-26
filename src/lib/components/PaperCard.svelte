<script>
    import { reconstructAbstract } from '#lib/utils/abstract.js';

    /** @type {{ paper: any }} */
    let { paper } = $props();

    let expanded = $state(false);

    let abstract = $derived(
        reconstructAbstract(paper.abstract_inverted_index)
    );

    let authors = $derived(
        (paper.authorships ?? [])
            .slice(0, 5)
            .map((/** @type {any} */ item) => item.author.display_name)
            .join(', ')
    );

    let truncated = $derived(abstract.length > 300);

    let abstractPreview = $derived(
        expanded || !truncated
            ? abstract
            : abstract.slice(0, 300) + '...'
    );
</script>

<article class="border-b border-stone-200 py-6">
    <div class="flex flex-wrap items-center gap-3 text-xs text-stone-500">
        <span>{paper.publication_year ?? 'Unknown year'}</span>

        {#if paper.open_access?.is_oa}
            <span class="rounded-md bg-emerald-50 px-2 py-1 text-emerald-700">
                Open access
            </span>
        {/if}
    </div>

    <h2 class="font-paper mt-2 text-xl font-semibold leading-snug">
        <a
            href={paper.doi || paper.id}
            target="_blank"
            rel="noopener noreferrer"
            class="transition hover:text-indigo-600"
        >
            {paper.title ?? 'Untitled paper'}
        </a>
    </h2>

    <p class="font-paper mt-4 text-base leading-relaxed text-stone-600">
        {authors}

        {#if paper.authorships?.length > 5}
            <span> et al.</span>
        {/if}
    </p>

    {#if paper.primary_location?.source?.display_name}
        <p class="mt-1 text-sm italic text-stone-500">
            {paper.primary_location.source.display_name}
        </p>
    {/if}

    {#if abstract}
        <p class="mt-4 text-sm leading-relaxed text-stone-600">
            {abstractPreview}
        </p>

        {#if truncated}
            <button
                onclick={() => (expanded = !expanded)}
                aria-expanded={expanded}
                class="mt-1 text-xs font-medium text-indigo-600 hover:underline"
            >
                {expanded ? 'Show less' : 'Read abstract'}
            </button>
        {/if}
    {/if}

    <div class="mt-4 flex flex-wrap items-center gap-5 text-xs text-stone-500">
        <span>{paper.cited_by_count.toLocaleString()} citations</span>

        {#if paper.doi}
            <a
                href={paper.doi}
                target="_blank"
                rel="noopener noreferrer"
                class="hover:text-indigo-600"
            >
                DOI
            </a>
        {/if}

        {#if paper.open_access?.oa_url}
            <a
                href={paper.open_access.oa_url}
                target="_blank"
                rel="noopener noreferrer"
                class="font-medium text-emerald-700 hover:underline"
            >
                Full text ↗
            </a>
        {/if}
    </div>
</article>