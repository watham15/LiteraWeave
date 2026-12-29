<script>
	import { onMount } from 'svelte';

	import X from '@lucide/svelte/icons/x';
	import Copy from '@lucide/svelte/icons/copy';
	import Check from '@lucide/svelte/icons/check';
	import ExternalLink from '@lucide/svelte/icons/external-link';

	import {
		citationFormats,
		generateCitation,
		getPublicationDetails
	} from '#lib/utils/citations.js';

	/** @type {{
	 *     paper: import('#lib/utils/citations.js').Publication,
	 *     onClose: () => void
	 * }}
	 */
	let { paper, onClose } = $props();

	/** @type {HTMLDialogElement | undefined} */
	let dialog = $state();

	/** @type {import('#lib/utils/citations.js').CitationFormat} */
	let selectedFormat = $state('apa');

	let copied = $state(false);
	let copyError = $state(false);

	let details = $derived(getPublicationDetails(paper));
	let publicationUrl = $derived(details.fullTextUrl ?? details.sourceUrl ?? details.doiUrl);

	let citation = $derived.by(() => {
		try {
			return generateCitation(paper, selectedFormat);
		} catch {
			return '';
		}
	});

	onMount(() => {
		const modal = dialog;
		if (!modal) return;

		modal.showModal();

		if (Reflect.has(modal, 'closedBy')) return;

		const controller = new AbortController();
		const options = { signal: controller.signal };
		let pressedOutside = false;

		/** @param {MouseEvent} event */
		function isOutside(event) {
			if (event.target !== modal) return false;

			const bounds = modal.getBoundingClientRect();

			return (
				event.clientX < bounds.left ||
				event.clientX >= bounds.right ||
				event.clientY < bounds.top ||
				event.clientY >= bounds.bottom
			);
		}

		modal.addEventListener(
			'pointerdown',
			(event) => {
				pressedOutside = isOutside(event);
			},
			options
		);

		modal.addEventListener(
			'click',
			(event) => {
				if (pressedOutside && isOutside(event)) {
					modal.close();
				}

				pressedOutside = false;
			},
			options
		);

		return () => controller.abort();
	});

	/** @param {string} format */
	function selectFormat(format) {
		if (format === 'apa' || format === 'mla' || format === 'chicago' || format === 'bibtex') {
			selectedFormat = format;
			copied = false;
			copyError = false;
		}
	}

	async function copyCitation() {
		copied = false;
		copyError = false;

		try {
			await navigator.clipboard.writeText(citation);
			copied = true;
		} catch {
			copyError = true;
		}
	}

	function close() {
		dialog?.close();
	}
</script>

<dialog
	bind:this={dialog}
	onclose={onClose}
	closedby="any"
	aria-labelledby="publication-title"
	class="fixed inset-0 m-auto max-h-[88dvh] w-[94%]
           max-w-3xl overflow-y-auto rounded-xl border
           border-line bg-[#FFF5F5] p-0 text-ink shadow-xl"
>
	<div
		class="sticky top-0 z-10 flex items-center justify-between
               border-b border-line bg-[#FFF5F5] px-6 py-4"
	>
		<span class="text-sm font-semibold"> Publication details </span>

		<button
			type="button"
			onclick={close}
			class="action-control cursor-pointer rounded-md px-3 py-2 text-sm font-semibold hover:bg-hover"
		>
			Close
		</button>
	</div>

	<div class="space-y-6 px-6 py-6 sm:px-8">
		<!-- Title and publication type -->

		<div class="space-y-3">
			<div class="flex flex-wrap items-center gap-3">
				<span class="text-xs capitalize opacity-65">
					{details.type.replaceAll('-', ' ')}
				</span>

				{#if details.year}
					<span class="text-xs opacity-65">
						{details.year}
					</span>
				{/if}

				{#if details.openAccess}
					<span
						class="rounded-md border border-emerald-600/40
                               px-2 py-1 text-xs text-emerald-700"
					>
						Open access
					</span>
				{/if}
			</div>

			<h2
				id="publication-title"
				class="font-serif text-2xl leading-snug
                       font-semibold sm:text-3xl"
			>
				{details.title}
			</h2>

			{#if details.authors.length}
				<p class="text-sm leading-relaxed opacity-80">
					{details.authors.join(', ')}
				</p>
			{/if}

			{#if details.source}
				<p class="font-serif text-base italic opacity-80">
					{details.source}
				</p>
			{/if}
		</div>

		<!-- Bibliographic information -->

		<dl
			class="grid grid-cols-2 gap-5 rounded-lg
                   border border-line p-4 sm:grid-cols-3"
		>
			<div>
				<dt class="text-xs opacity-60">Published</dt>
				<dd class="mt-1 text-sm">
					{details.year ?? 'Unavailable'}
				</dd>
			</div>

			<div>
				<dt class="text-xs opacity-60">Citations</dt>
				<dd class="mt-1 text-sm">
					{details.citationCount?.toLocaleString() ?? 'Unavailable'}
				</dd>
			</div>

			<div>
				<dt class="text-xs opacity-60">Publication type</dt>
				<dd class="mt-1 text-sm capitalize">
					{details.type.replaceAll('-', ' ')}
				</dd>
			</div>

			{#if details.volume}
				<div>
					<dt class="text-xs opacity-60">Volume</dt>
					<dd class="mt-1 text-sm">{details.volume}</dd>
				</div>
			{/if}

			{#if details.issue}
				<div>
					<dt class="text-xs opacity-60">Issue</dt>
					<dd class="mt-1 text-sm">{details.issue}</dd>
				</div>
			{/if}

			{#if details.pages}
				<div>
					<dt class="text-xs opacity-60">Pages</dt>
					<dd class="mt-1 text-sm">{details.pages}</dd>
				</div>
			{/if}
		</dl>

		<!-- External links -->

		{#if publicationUrl}
			<a
				href={publicationUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="action-control inline-flex items-center gap-2
               rounded-md border border-line px-3 py-2
               text-xs hover:bg-hover"
			>
				<ExternalLink size={14} />
				Open publication
			</a>
		{/if}

		<!-- Abstract -->

		<section class="space-y-3 border-t border-line pt-5">
			<h3 class="font-serif text-lg font-semibold">Abstract</h3>

			{#if details.abstract}
				<p class="font-serif text-base leading-relaxed">
					{details.abstract}
				</p>
			{:else}
				<p class="text-sm opacity-60">No abstract is available for this publication.</p>
			{/if}
		</section>

		<!-- Citation generator -->

		<section class="space-y-4 border-t border-line pt-5">
			<h3 class="font-serif text-lg font-semibold">Cite this publication</h3>

			<div class="flex flex-wrap gap-2">
				{#each citationFormats as format (format.value)}
					<button
						type="button"
						onclick={() => selectFormat(format.value)}
						aria-pressed={selectedFormat === format.value}
						class={[
							'action-control cursor-pointer rounded-md',
							'border border-line px-4 py-2 text-xs',
							'transition-colors hover:bg-hover',
							selectedFormat === format.value ? 'bg-[#E2B4BD] font-semibold' : ''
						]}
					>
						{format.label}
					</button>
				{/each}
			</div>

			<div class="rounded-lg border border-line bg-white/30 p-4">
				{#if citation}
					{#if selectedFormat === 'bibtex'}
						<pre
							class="overflow-x-auto font-mono
                                   text-xs leading-relaxed break-words
                                   whitespace-pre-wrap">{citation}</pre>
					{:else}
						<p class="font-serif text-sm leading-relaxed">
							{citation}
						</p>
					{/if}
				{:else}
					<p class="text-sm opacity-60">Unable to generate this citation.</p>
				{/if}
			</div>

			<div class="flex items-center justify-end gap-3">
				<span aria-live="polite" class="text-xs opacity-70">
					{#if copyError}
						Select and copy the citation manually.
					{:else if copied}
						Copied to clipboard.
					{/if}
				</span>

				<button
					type="button"
					onclick={copyCitation}
					disabled={!citation}
					class="action-control inline-flex cursor-pointer
                           items-center gap-2 rounded-md bg-[#E2B4BD]
                           px-4 py-2 text-sm font-semibold
                           disabled:cursor-not-allowed
                           disabled:opacity-50"
				>
					{#if copied}
						<Check size={16} />
						Copied
					{:else}
						<Copy size={16} />
						Copy citation
					{/if}
				</button>
			</div>
		</section>
	</div>
</dialog>

<style>
	dialog::backdrop {
		background: rgb(74 74 74 / 35%);
		backdrop-filter: blur(3px);
	}

	dialog[open] {
		animation: modal-enter 180ms ease-out;
	}

	@keyframes modal-enter {
		from {
			opacity: 0;
			transform: translateY(8px) scale(0.99);
		}

		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		dialog[open] {
			animation: none;
		}
	}
</style>
