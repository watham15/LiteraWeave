<script>
	import { page } from '$app/state';

	import Menu from '@lucide/svelte/icons/menu';
	import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
	import Bookmark from '@lucide/svelte/icons/bookmark';
	import Folder from '@lucide/svelte/icons/folder';
	import Tag from '@lucide/svelte/icons/tag';
	import Plus from '@lucide/svelte/icons/plus';
	import LogOut from '@lucide/svelte/icons/log-out';

	/** @type {{
	 *   data: import('./$types').LayoutData,
	 *   children: import('svelte').Snippet
	 * }} */
	let { data, children } = $props();

	let mobileOpen = $state(false);

	let currentFolder = $derived(page.url.searchParams.get('folder'));

	let currentTag = $derived(page.url.searchParams.get('tag'));

	let inLibrary = $derived(page.url.pathname === '/dashboard/library');

	const linkClass =
		'action-control flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-ink hover:bg-hover';
</script>

<div
	class="grid min-h-[80vh] grid-cols-1
           md:grid-cols-[15rem_minmax(0,1fr)]
           md:items-start"
>
	<aside
		aria-label="Dashboard sidebar"
		class="border-b border-line bg-canvas md:sticky
               md:top-0 md:h-dvh md:overflow-y-auto
               md:border-r md:border-b-0"
	>
		<div class="p-3 md:hidden">
			<button
				type="button"
				aria-label="Toggle dashboard menu"
				aria-expanded={mobileOpen}
				aria-controls="dashboard-navigation"
				onclick={() => (mobileOpen = !mobileOpen)}
				class="action-control rounded-md p-2 hover:bg-hover"
			>
				<Menu size={22} stroke-width={1.5} />
			</button>
		</div>

		<nav
			id="dashboard-navigation"
			aria-label="Dashboard navigation"
			class={['space-y-2 px-4 py-5', mobileOpen ? 'block' : 'hidden', 'md:block']}
		>
			<a
				href="/dashboard"
				onclick={() => (mobileOpen = false)}
				class={[linkClass, page.url.pathname === '/dashboard' && 'bg-selected']}
			>
				<LayoutDashboard size={18} stroke-width={1.5} />
				Dashboard
			</a>

			<a
				href="/dashboard/library"
				onclick={() => (mobileOpen = false)}
				class={[linkClass, inLibrary && !currentFolder && !currentTag && 'bg-selected']}
			>
				<Bookmark size={18} stroke-width={1.5} />
				Bookmarks
			</a>

			<!-- Custom folders -->

			<div class="border-t border-line pt-4">
				<div class="mb-2 flex items-center justify-between px-3">
					<span class="text-xs font-medium text-muted"> Folders </span>

					<a
						href="/dashboard/library?create=folder"
						title="New folder"
						aria-label="New folder"
						class="action-control rounded-md p-1.5
                               hover:bg-hover"
					>
						<Plus size={15} />
					</a>
				</div>

				{#each data.folders as folder (folder.id)}
					<a
						href={`/dashboard/library?folder=${folder.id}`}
						onclick={() => (mobileOpen = false)}
						class={[linkClass, inLibrary && currentFolder === folder.id && 'bg-selected']}
					>
						<Folder size={17} stroke-width={1.5} />

						<span class="truncate">
							{folder.name}
						</span>
					</a>
				{/each}
			</div>

			<!-- User tags -->

			<div class="border-t border-line pt-4">
				<div class="mb-2 flex items-center justify-between px-3">
					<span class="text-xs font-medium text-muted"> Tags </span>

					<a
						href="/dashboard/library?create=tag"
						title="New tag"
						aria-label="New tag"
						class="action-control rounded-md p-1.5
                               hover:bg-hover"
					>
						<Plus size={15} />
					</a>
				</div>

				{#each data.tags as tag (tag.id)}
					<a
						href={`/dashboard/library?tag=${tag.id}`}
						onclick={() => (mobileOpen = false)}
						class={[linkClass, inLibrary && currentTag === tag.id && 'bg-selected']}
					>
						<Tag size={16} stroke-width={1.5} />

						<span class="truncate">
							{tag.name}
						</span>
					</a>
				{/each}
			</div>

			{#if data.catalogError}
				<p role="alert" class="px-3 text-xs text-muted">Unable to load library collections.</p>
			{/if}

			<!-- Logout remains the last entry -->

			<form method="POST" action="/dashboard?/logout" class="border-t border-line pt-3">
				<button
					type="submit"
					class="flex w-full cursor-pointer items-center
                           gap-3 rounded-md border border-control
                           px-3 py-2.5 text-sm text-ink
                           hover:bg-hover"
				>
					<LogOut size={18} stroke-width={1.5} />
					Log out
				</button>
			</form>
		</nav>
	</aside>

	<div class="min-w-0">
		{@render children()}
	</div>
</div>
