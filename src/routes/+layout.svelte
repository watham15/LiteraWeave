<script>
	import { navigating, page } from '$app/state';

	import './layout.css';
	import Navbar from '#lib/components/Navbar.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';

	/** @type {{
	 *   data: import('./$types').LayoutData,
	 *   children: import('svelte').Snippet
	 * }} */
	let { data, children } = $props();

	let showSidebar = $derived(
		page.url.pathname !== '/' ||
			Boolean(page.url.searchParams.get('query')?.trim()) ||
			(navigating.to?.url.pathname === '/' &&
				Boolean(navigating.to.url.searchParams.get('query')?.trim()))
	);
</script>

<div class="flex min-h-screen flex-col bg-canvas text-ink antialiased">
	<Navbar />

	<div
		class={[
			'flex-1',
			showSidebar &&
				'grid min-h-[80vh] grid-cols-1 md:grid-cols-[15rem_minmax(0,1fr)] md:items-start'
		]}
	>
		{#if showSidebar}
			<Sidebar
				signedIn={Boolean(data.user)}
				folders={data.folders}
				tags={data.tags}
				catalogError={data.catalogError}
			/>
		{/if}

		<div class="min-w-0">
			{@render children()}
		</div>
	</div>
</div>
