<script>
    import { page } from '$app/state';

    let user = $derived(page.data.user);
</script>

<header class="border-b border-line bg-canvas">
    <nav
        aria-label="Main navigation"
        class="mx-auto flex max-w-6xl items-center
               justify-between px-6 py-4"
    >
        <a
            href="/"
            class="font-serif text-2xl font-semibold
                   tracking-tight text-ink"
        >
            LiteraWeave
        </a>

        {#if user}
            <a
                href="/dashboard"
                class="cursor-pointer rounded-lg border
                       border-control px-4 py-2 text-sm
                       transition-colors hover:bg-hover"
            >
                Dashboard
            </a>
        {:else}
            <a
                href="/login"
                class="cursor-pointer rounded-lg border
                       border-control px-5 py-2 text-sm
                       font-medium text-ink
                       transition-colors hover:bg-hover"
            >
                Log in
            </a>
        {/if}
    </nav>
</header>
