<script>
    import './layout.css';
    import Navbar from '#lib/components/Navbar.svelte';

    let { children } = $props();
</script>

<div class="flex min-h-screen flex-col bg-stone-50 text-stone-900 antialiased">
    <Navbar />

    <div class="flex-1">
        {@render children()}
    </div>

    <!-- <footer class="border-t border-stone-200 px-6 py-5">
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <span class="text-sm font-semibold">
                citefield.
            </span>

            <p class="text-xs text-stone-500">
                Scholarly data provided by
                <a
                    href="https://openalex.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="underline underline-offset-2 hover:text-stone-900"
                >
                    OpenAlex
                </a>
            </p>
        </div>
    </footer> -->
</div>