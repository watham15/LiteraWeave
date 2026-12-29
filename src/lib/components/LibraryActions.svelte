<script>
	import { invalidate } from '$app/navigation';

	import Bookmark from '@lucide/svelte/icons/bookmark';
	import FolderPlus from '@lucide/svelte/icons/folder-plus';
	import Tag from '@lucide/svelte/icons/tag';
	import Plus from '@lucide/svelte/icons/plus';
	import Check from '@lucide/svelte/icons/check';

	/** @typedef {{ id: string, name: string }} Entry */

	/** @type {{
	 *   workId: string,
	 *   initialBookmarked?: boolean,
	 *   onChanged?: () => void | Promise<void>
	 * }} */
	let { workId, initialBookmarked = false, onChanged } = $props();

	/** @type {boolean | null} */
	let bookmarkOverride = $state(null);

	let bookmarked = $derived(bookmarkOverride ?? initialBookmarked);

	/** @type {'folder' | 'tag' | null} */
	let panel = $state(null);

	/** @type {{
	 *   folders: Entry[],
	 *   tags: Entry[],
	 *   folderIds: string[],
	 *   tagIds: string[]
	 * }} */
	let catalog = $state({
		folders: [],
		tags: [],
		folderIds: [],
		tagIds: []
	});

	let name = $state('');
	let loading = $state(false);
	let pending = $state(false);
	let message = $state('');

	/** @type {HTMLDivElement | undefined} */
	let container;

	let entries = $derived(panel === 'folder' ? catalog.folders : catalog.tags);

	let selectedIds = $derived(panel === 'folder' ? catalog.folderIds : catalog.tagIds);

	const iconClass =
		'action-control flex h-9 w-9 items-center justify-center rounded-md text-muted hover:bg-hover hover:text-ink disabled:opacity-40';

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

	async function loadStatus() {
		loading = true;
		message = '';

		try {
			const params = new URLSearchParams({ workId });

			const response = await fetch(`/api/library?${params}`);
			const result = await response.json();

			if (!response.ok) {
				throw new Error(result.error);
			}

			catalog = {
				folders: result.folders,
				tags: result.tags,
				folderIds: result.folderIds,
				tagIds: result.tagIds
			};

			bookmarkOverride = result.bookmarked;
		} catch {
			message = 'Unable to load your library.';
		} finally {
			loading = false;
		}
	}

	/** @param {'folder' | 'tag'} kind */
	async function togglePanel(kind) {
		if (panel === kind) {
			panel = null;
			return;
		}

		panel = kind;
		name = '';

		await loadStatus();
	}

	async function toggleBookmark() {
		if (pending) return;

		pending = true;
		message = '';

		const enabled = !bookmarked;

		try {
			await post({
				action: 'set-bookmark',
				workId,
				enabled
			});

			bookmarkOverride = enabled;

			await onChanged?.();
		} catch (error) {
			message = error instanceof Error ? error.message : 'Unable to update bookmark.';
		} finally {
			pending = false;
		}
	}

	/** @param {string} id */
	async function toggleMembership(id) {
		if (!panel || pending) return;

		const kind = panel;
		const enabled = !selectedIds.includes(id);

		pending = true;
		message = '';

		try {
			await post({
				action: `set-${kind}`,
				workId,
				targetId: id,
				enabled
			});

			await loadStatus();
			await onChanged?.();
		} catch (error) {
			message = error instanceof Error ? error.message : 'Unable to update publication.';
		} finally {
			pending = false;
		}
	}

	/** @param {SubmitEvent} event */
	async function createEntry(event) {
		event.preventDefault();

		if (!panel || !name.trim() || pending) return;

		const kind = panel;

		pending = true;
		message = '';

		try {
			const entry = await post({
				action: `create-${kind}`,
				name: name.trim()
			});

			await Promise.all([
				post({
					action: `set-${kind}`,
					workId,
					targetId: entry.id,
					enabled: true
				}),
				invalidate('app:library-catalog')
			]);

			name = '';

			await loadStatus();
			await onChanged?.();
		} catch (error) {
			message = error instanceof Error ? error.message : 'Unable to create entry.';
		} finally {
			pending = false;
		}
	}
</script>

<svelte:window
	onclick={(event) => {
		if (event.target instanceof Node && !container?.contains(event.target)) {
			panel = null;
		}
	}}
	onkeydown={(event) => {
		if (event.key === 'Escape') {
			panel = null;
		}
	}}
/>

<div bind:this={container} class="relative mt-3">
	<div class="flex items-center gap-1">
		<button
			type="button"
			title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
			aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark'}
			aria-pressed={bookmarked}
			disabled={pending}
			onclick={toggleBookmark}
			class={[iconClass, bookmarked && 'bg-selected text-ink']}
		>
			<Bookmark size={18} stroke-width={1.5} fill={bookmarked ? 'currentColor' : 'none'} />
		</button>

		<button
			type="button"
			title="Add to folder"
			aria-label="Add to folder"
			aria-expanded={panel === 'folder'}
			onclick={() => togglePanel('folder')}
			class={[iconClass, panel === 'folder' && 'bg-selected']}
		>
			<FolderPlus size={18} stroke-width={1.5} />
		</button>

		<button
			type="button"
			title="Manage tags"
			aria-label="Manage tags"
			aria-expanded={panel === 'tag'}
			onclick={() => togglePanel('tag')}
			class={[iconClass, panel === 'tag' && 'bg-selected']}
		>
			<Tag size={18} stroke-width={1.5} />
		</button>
	</div>

	{#if panel}
		<div
			class="absolute top-11 left-0 z-40 w-64
                   max-w-[calc(100vw-3rem)] rounded-lg
                   border border-line bg-canvas p-4 shadow-lg"
		>
			<p class="mb-3 text-sm font-medium text-ink">
				{panel === 'folder' ? 'Add to folder' : 'Manage tags'}
			</p>

			{#if loading}
				<p class="py-3 text-xs text-muted">Loading...</p>
			{:else}
				<div class="max-h-48 space-y-1 overflow-y-auto">
					{#each entries as entry (entry.id)}
						<button
							type="button"
							disabled={pending}
							aria-pressed={selectedIds.includes(entry.id)}
							onclick={() => toggleMembership(entry.id)}
							class="action-control flex w-full
                                   items-center justify-between
                                   rounded-md px-3 py-2 text-left
                                   text-sm text-ink hover:bg-hover"
						>
							<span class="truncate">
								{entry.name}
							</span>

							{#if selectedIds.includes(entry.id)}
								<Check size={15} stroke-width={2} />
							{/if}
						</button>
					{:else}
						<p class="py-2 text-xs text-muted">
							{panel === 'folder' ? 'No folders yet.' : 'No tags yet.'}
						</p>
					{/each}
				</div>

				<form
					onsubmit={createEntry}
					class="mt-3 flex gap-2 border-t
                           border-line pt-3"
				>
					<input
						type="text"
						bind:value={name}
						maxlength="50"
						aria-label={`New ${panel} name`}
						placeholder={`New ${panel}...`}
						class="min-w-0 flex-1 rounded-md
                               border border-control bg-canvas
                               px-3 py-2 text-xs text-ink"
					/>

					<button
						type="submit"
						disabled={pending || !name.trim()}
						title={`Create ${panel}`}
						aria-label={`Create ${panel}`}
						class="action-control rounded-md
                               bg-primary px-3 text-primary-ink
                               hover:bg-primary-hover disabled:opacity-40"
					>
						<Plus size={16} />
					</button>
				</form>
			{/if}
		</div>
	{/if}

	{#if message}
		<p role="status" class="mt-2 text-xs text-muted">
			{message}
		</p>
	{/if}
</div>
