<script>
    import { page } from '$app/state';

    let { children } = $props();

    let mobileOpen = $state(false);

    const links = [
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/dashboard/bookmarks', label: 'Bookmarks' }
    ];
</script>

<div
    class="grid min-h-[80vh] grid-cols-1
           md:grid-cols-[14rem_minmax(0,1fr)]
           md:items-start"
>
    <aside
        aria-label="Dashboard sidebar"
        class="border-b border-line bg-canvas
               md:sticky md:top-0 md:h-dvh
               md:border-r md:border-b-0"
    >
        <div class="p-3 md:hidden">
            <button
                type="button"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
                aria-controls="dashboard-navigation"
                onclick={() => mobileOpen = !mobileOpen}
                class="action-control flex h-10 w-10 items-center
                       justify-center rounded-lg hover:bg-hover"
            >
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    aria-hidden="true"
                >
                    <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>
        </div>

        <nav
            id="dashboard-navigation"
            aria-label="Dashboard navigation"
            class={[
                'space-y-2 px-4 py-5',
                mobileOpen ? 'block' : 'hidden',
                'md:block'
            ]}
        >
            {#each links as link}
                <a
                    href={link.href}
                    onclick={() => mobileOpen = false}
                    aria-current={page.url.pathname === link.href
                        ? 'page'
                        : undefined}
                    class={[
                        'action-control flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium text-ink hover:bg-hover',
                        page.url.pathname === link.href && 'bg-selected'
                    ]}
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                    >
                        {#if link.href === '/dashboard'}
                            <rect x="3" y="3" width="7" height="7" rx="1" />
                            <rect x="14" y="3" width="7" height="7" rx="1" />
                            <rect x="3" y="14" width="7" height="7" rx="1" />
                            <rect x="14" y="14" width="7" height="7" rx="1" />
                        {:else}
                            <path d="M6 4h12v17l-6-4-6 4z" />
                        {/if}
                    </svg>

                    {link.label}
                </a>
            {/each}

            <form
                method="POST"
                action="/dashboard?/logout"
                class="border-t border-line pt-3"
            >
                <button
                    type="submit"
                    class="flex w-full cursor-pointer items-center
                           gap-3 rounded-md border border-control
                           px-4 py-3 text-sm font-medium
                           text-ink hover:bg-hover"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M10 17l5-5-5-5" />
                        <path d="M15 12H3" />
                        <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
                    </svg>

                    Log out
                </button>
            </form>
        </nav>
    </aside>

    <div class="min-w-0">
        {@render children()}
    </div>
</div>
