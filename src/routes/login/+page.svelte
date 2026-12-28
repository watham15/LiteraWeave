<script>
    /** @type {{ form: import('./$types').ActionData }} */
    let { form } = $props();

    let showPassword = $state(false);

    const inputClass =
        'w-full rounded-lg border border-control bg-surface px-4 py-3 text-sm text-ink';

    const toggleClass =
        'absolute inset-y-0 right-4 cursor-pointer text-xs font-medium text-muted hover:text-ink';
</script>

<svelte:head>
    <title>Log in — LiteraWeave</title>
</svelte:head>

<section
    class="mx-auto flex min-h-[75vh] max-w-md
           flex-col justify-center px-6 py-16"
>
    <h1 class="font-serif text-4xl tracking-tight text-ink">
        Welcome back.
    </h1>

    <p class="mt-3 text-sm text-muted">
        Sign in to your research workspace.
    </p>

    {#if form?.error}
        <p
            role="alert"
            class="mt-6 rounded-lg border border-line
                   bg-hover p-4 text-sm text-ink"
        >
            {form.error}
        </p>
    {/if}

    <form method="POST" class="mt-8 space-y-5">
        <div>
            <label
                for="email"
                class="mb-2 block text-sm text-ink"
            >
                Email address
            </label>

            <input
                id="email"
                type="email"
                name="email"
                value={form?.email ?? ''}
                autocomplete="email"
                maxlength="254"
                required
                class={inputClass}
            />
        </div>

        <div>
            <label
                for="password"
                class="mb-2 block text-sm text-ink"
            >
                Password
            </label>

            <div class="relative">
                <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autocomplete="current-password"
                    maxlength="72"
                    required
                    class={[inputClass, 'pr-20']}
                />

                <button
                    type="button"
                    onclick={() => showPassword = !showPassword}
                    aria-label={showPassword
                        ? 'Hide password'
                        : 'Show password'}
                    class={toggleClass}
                >
                    {showPassword ? 'Hide' : 'Show'}
                </button>
            </div>
        </div>

        <button
            type="submit"
            class="w-full cursor-pointer rounded-lg bg-primary
                   px-5 py-3.5 text-sm font-medium
                   text-primary-ink transition-colors
                   hover:bg-primary-hover"
        >
            Log in
        </button>
    </form>

    <div class="my-8 border-t border-line"></div>

    <p class="text-center text-sm text-muted">
        New to LiteraWeave?

        <a
            href="/signup"
            class="font-medium text-ink underline underline-offset-4"
        >
            Create an account
        </a>
    </p>
</section>
