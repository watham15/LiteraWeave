<script>
    import { page } from '$app/state';

    let isHome = $derived(page.url.pathname === '/');
</script>

<header class="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur-md">
    <nav class="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">

        <a href="/" class="text-xl font-bold tracking-tight text-stone-900">
            LiteraWeave<span class="text-indigo-600">.</span>
        </a>

        <div class="flex items-center gap-6 text-sm font-medium">
            <a
                href="/"
                aria-current={isHome ? 'page' : undefined}
                class="transition hover:text-indigo-600"
                class:text-indigo-600={isHome}
                class:text-stone-500={!isHome}
            >
                Discover
            </a>

            <!-- <a
                href="https://openalex.org"
                target="_blank"
                rel="noopener noreferrer"
                class="text-stone-500 transition hover:text-indigo-600"
            >
                OpenAlex ↗
            </a> -->
        </div>

    </nav>
</header>