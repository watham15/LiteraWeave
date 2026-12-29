<script>
	import { goto, refreshAll, afterNavigate } from '$app/navigation';

	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Bookmark from '@lucide/svelte/icons/bookmark';

	import LibraryActions from '#lib/components/LibraryActions.svelte';
	import { resolve } from '$app/paths';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	let editing = $state(false);
	let name = $state('');
	let pending = $state(false);
	let message = $state('');

	afterNavigate(() => {
		editing = false;
		name = '';
		message = '';
	});

	/** @param {Record<string, unknown>} body */
	async function post(body) {
		const response = await fetch('/api/library', {
			method: 'POST',

			headers: {
				'Content-Type': 'application/json'
			},

			body: JSON.stringify(body)
		});

		const result = await response.json();

		if (!response.ok) {
			throw new Error(result.error ?? 'Operation failed.');
		}

		return result;
	}

	/** @param {SubmitEvent} event */
	async function saveEntry(event) {
		event.preventDefault();

		if (pending || !name.trim()) return;

		pending = true;
		message = '';

		try {
			if (editing) {
				await post({
					action: `rename-${data.kind}`,
					targetId: data.targetId,
					name: name.trim()
				});

				editing = false;

				await refreshAll();
			} else if (data.createKind) {
				const kind = data.createKind;

				const entry = await post({
					action: `create-${kind}`,
					name: name.trim()
				});

				await goto(`/dashboard/library?${kind}=${entry.id}`);

				await refreshAll();
			}

			name = '';
		} catch (error) {
			message = error instanceof Error ? error.message : 'Unable to save changes.';
		} finally {
			pending = false;
		}
	}

	async function deleteEntry() {
		if (!data.targetId || pending) return;

		const confirmed = window.confirm(
			`Delete "${data.title}"? This will remove its assignments, but retain publications saved elsewhere.`
		);

		if (!confirmed) return;

		pending = true;

		try {
			await post({
				action: `delete-${data.kind}`,
				targetId: data.targetId
			});

			await goto('/dashboard/library');
			await refreshAll();
		} catch (error) {
			message = error instanceof Error ? error.message : 'Unable to delete entry.';
		} finally {
			pending = false;
		}
	}

	/** @param {number} page */
	function pageHref(page) {
		const params = new URLSearchParams({
			page: String(page)
		});

		if (data.targetId && data.kind !== 'bookmark') {
			params.set(data.kind, data.targetId);
		}

		return `/dashboard/library?${params}`;
	}

	/** @param {unknown} value */
	function safeLink(value) {
		if (typeof value !== 'string') return null;

		try {
			const url = new URL(value);

			return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
				? url.href
				: null;
		} catch {
			return null;
		}
	}
</script>

<svelte:head>
	<title>{data.title} — LiteraWeave</title>
</svelte:head>

<section class="mx-auto max-w-5xl px-6 py-12">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="font-serif text-4xl text-ink">
				{data.title}
			</h1>

			<p class="mt-2 text-sm text-muted">
				{data.total} publications
			</p>
		</div>

		{#if data.targetId}
			<div class="flex gap-2">
				<button
					type="button"
					title="Rename"
					aria-label={`Rename ${data.kind}`}
					onclick={() => {
						name = data.title;
						editing = true;
					}}
					class="action-control rounded-md border
                           border-control p-2.5 hover:bg-hover"
				>
					<Pencil size={17} stroke-width={1.5} />
				</button>

				<button
					type="button"
					title="Delete"
					aria-label={`Delete ${data.kind}`}
					disabled={pending}
					onclick={deleteEntry}
					class="action-control rounded-md border
                           border-control p-2.5 hover:bg-hover"
				>
					<Trash2 size={17} stroke-width={1.5} />
				</button>
			</div>
		{/if}
	</div>

	{#if data.createKind || editing}
		<form
			onsubmit={saveEntry}
			class="mt-6 rounded-lg border border-line
                   bg-canvas p-5"
		>
			<label for="entry-name" class="text-sm font-medium">
				{editing ? `Rename ${data.kind}` : `Create ${data.createKind}`}
			</label>

			<div class="mt-3 flex gap-3">
				<input
					id="entry-name"
					type="text"
					bind:value={name}
					maxlength="50"
					required
					class="min-w-0 flex-1 rounded-md
                           border border-control bg-canvas
                           px-4 py-2.5 text-sm"
				/>

				<button
					type="submit"
					disabled={pending}
					class="action-control rounded-md bg-primary
                           px-5 py-2.5 text-sm text-primary-ink
                           hover:bg-primary-hover"
				>
					Save
				</button>

				<button
					type="button"
					onclick={() => {
						editing = false;

						if (data.createKind) {
							goto('/dashboard/library');
						}
					}}
					class="action-control px-3 text-sm text-muted"
				>
					Cancel
				</button>
			</div>
		</form>
	{/if}

	{#if message}
		<p role="alert" class="mt-4 text-sm text-muted">
			{message}
		</p>
	{/if}

	{#if data.error}
		<p role="alert" class="py-10 text-sm text-muted">
			{data.error}
		</p>
	{:else if data.items.length === 0}
		<div class="mt-12 rounded-lg border border-line p-10 text-center">
			<Bookmark size={32} stroke-width={1} class="mx-auto text-muted" />

			<p class="mt-4 font-serif text-xl text-ink">No saved publications yet.</p>

			<a
				href={resolve("/dashboard")}
				class="action-control mt-5 inline-block
                       rounded-md bg-primary px-5 py-2.5
                       text-sm text-primary-ink hover:bg-primary-hover"
			>
				Discover publications
			</a>
		</div>
	{:else}
		<div class="mt-8 divide-y divide-line border-y border-line">
			{#each data.items as item (item.work_id)}
				{const paper = $derived(item.metadata)}

				<article class="py-6">
					<div
						class="flex flex-wrap items-center gap-3
                                text-xs text-muted"
					>
						{#if paper.publication_year}
							<span>{paper.publication_year}</span>
						{/if}

						{#if paper.type}
							<span class="capitalize">
								{paper.type.replace(/[-_]/g, ' ')}
							</span>
						{/if}

						{#if paper.is_open_access}
							<span
								class="rounded-sm border
                                       border-emerald-600/60
                                       px-2 py-0.5 text-emerald-800"
							>
								Open access
							</span>
						{/if}
					</div>

					<div class="mt-2 flex items-start gap-3">
						<h2 class="font-serif text-xl font-medium text-ink">
							{paper.title}
						</h2>

						<a
							href={safeLink(paper.source_url) ?? safeLink(paper.doi) ?? item.work_id}
							target="_blank"
							rel="noopener noreferrer"
							title="Open original publication"
							aria-label="Open original publication"
							class="action-control mt-1 shrink-0 text-muted"
						>
							<ExternalLink size={17} stroke-width={1.5} />
						</a>
					</div>

					{#if paper.authors?.length}
						<p class="mt-2 text-sm text-muted">
							{paper.authors.slice(0, 5).join(', ')}

							{#if paper.authors.length > 5}
								et al.
							{/if}
						</p>
					{/if}

					{#if paper.source_name}
						<p class="mt-2 font-serif text-sm text-muted italic">
							{paper.source_name}
						</p>
					{/if}

					<LibraryActions
						workId={item.work_id}
						initialBookmarked={Boolean(item.bookmarked_at)}
						onChanged={refreshAll}
					/>
				</article>
			{/each}
		</div>

		{#if data.totalPages > 1}
			<nav aria-label="Library pagination" class="mt-8 flex items-center justify-center gap-4">
				{#if data.page > 1}
					<a
						href={pageHref(data.page - 1)}
						class="action-control rounded-md border
                               border-control px-3 py-2 text-xs"
					>
						Previous
					</a>
				{/if}

				<span class="text-xs text-muted">
					Page {data.page} of {data.totalPages}
				</span>

				{#if data.page < data.totalPages}
					<a
						href={pageHref(data.page + 1)}
						class="action-control rounded-md border
                               border-control px-3 py-2 text-xs"
					>
						Next
					</a>
				{/if}
			</nav>
		{/if}
	{/if}
</section>
