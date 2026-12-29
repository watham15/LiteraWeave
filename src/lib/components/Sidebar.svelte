<script>
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';

	import Menu from '@lucide/svelte/icons/menu';
	import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
	import Bookmark from '@lucide/svelte/icons/bookmark';
	import Folder from '@lucide/svelte/icons/folder';
	import Tag from '@lucide/svelte/icons/tag';
	import Plus from '@lucide/svelte/icons/plus';
	import LogIn from '@lucide/svelte/icons/log-in';
	import LogOut from '@lucide/svelte/icons/log-out';
	import UserPlus from '@lucide/svelte/icons/user-plus';

	/** @typedef {{ id: string, name: string }} Entry */

	/** @type {{
	 *   signedIn: boolean,
	 *   folders: Entry[],
	 *   tags: Entry[],
	 *   catalogError: boolean
	 * }} */
	let { signedIn, folders, tags, catalogError } = $props();

	let mobileOpen = $state(false);

	let pathname = $derived(page.url.pathname);
	let inLibrary = $derived(pathname === '/dashboard/library');
	let currentFolder = $derived(page.url.searchParams.get('folder'));
	let currentTag = $derived(page.url.searchParams.get('tag'));
	let inBookmarks = $derived(inLibrary && !currentFolder && !currentTag);

	const linkClass =
		'action-control flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-ink hover:bg-hover';

	afterNavigate(() => {
		mobileOpen = false;
	});
</script>

<aside
	aria-label="Workspace sidebar"
	class="border-b border-line bg-canvas md:sticky
           md:top-0 md:h-dvh md:overflow-y-auto
           md:border-r md:border-b-0"
>
	<div class="p-3 md:hidden">
		<button
			type="button"
			aria-label="Toggle sidebar menu"
			aria-expanded={mobileOpen}
			aria-controls="sidebar-navigation"
			onclick={() => (mobileOpen = !mobileOpen)}
			class="action-control rounded-md p-2 hover:bg-hover"
		>
			<Menu size={22} stroke-width={1.5} />
		</button>
	</div>

	<nav
		id="sidebar-navigation"
		aria-label="Workspace navigation"
		class={['space-y-2 px-4 py-5', mobileOpen ? 'block' : 'hidden', 'md:block']}
	>
		{#if signedIn}
			<a
				href="/dashboard"
				aria-current={pathname === '/dashboard' ? 'page' : undefined}
				class={[linkClass, pathname === '/dashboard' && 'bg-selected']}
			>
				<LayoutDashboard size={18} stroke-width={1.5} />
				Dashboard
			</a>

			<a
				href="/dashboard/library"
				aria-current={inBookmarks ? 'page' : undefined}
				class={[linkClass, inBookmarks && 'bg-selected']}
			>
				<Bookmark size={18} stroke-width={1.5} />
				Bookmarks
			</a>

			<div class="border-t border-line pt-4">
				<div class="mb-2 flex items-center justify-between px-3">
					<span class="text-xs font-medium text-muted">Folders</span>

					<a
						href="/dashboard/library?create=folder"
						title="New folder"
						aria-label="New folder"
						class="action-control rounded-md p-1.5 hover:bg-hover"
					>
						<Plus size={15} />
					</a>
				</div>

				{#each folders as folder (folder.id)}
					<a
						href={`/dashboard/library?folder=${folder.id}`}
						aria-current={inLibrary && currentFolder === folder.id ? 'page' : undefined}
						class={[linkClass, inLibrary && currentFolder === folder.id && 'bg-selected']}
					>
						<Folder size={17} stroke-width={1.5} />
						<span class="truncate">{folder.name}</span>
					</a>
				{/each}
			</div>

			<div class="border-t border-line pt-4">
				<div class="mb-2 flex items-center justify-between px-3">
					<span class="text-xs font-medium text-muted">Tags</span>

					<a
						href="/dashboard/library?create=tag"
						title="New tag"
						aria-label="New tag"
						class="action-control rounded-md p-1.5 hover:bg-hover"
					>
						<Plus size={15} />
					</a>
				</div>

				{#each tags as tag (tag.id)}
					<a
						href={`/dashboard/library?tag=${tag.id}`}
						aria-current={inLibrary && currentTag === tag.id ? 'page' : undefined}
						class={[linkClass, inLibrary && currentTag === tag.id && 'bg-selected']}
					>
						<Tag size={16} stroke-width={1.5} />
						<span class="truncate">{tag.name}</span>
					</a>
				{/each}
			</div>

			{#if catalogError}
				<p role="alert" class="px-3 text-xs text-muted">Unable to load library collections.</p>
			{/if}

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
		{:else}
			<a
				href="/login"
				aria-current={pathname === '/login' ? 'page' : undefined}
				class={[linkClass, pathname === '/login' && 'bg-selected']}
			>
				<LogIn size={18} stroke-width={1.5} />
				Log in
			</a>

			<a
				href="/signup"
				aria-current={pathname === '/signup' ? 'page' : undefined}
				class={[linkClass, pathname === '/signup' && 'bg-selected']}
			>
				<UserPlus size={18} stroke-width={1.5} />
				Create an account
			</a>
		{/if}
	</nav>
</aside>
