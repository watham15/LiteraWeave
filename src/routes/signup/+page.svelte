<script>
    import { onMount } from 'svelte';

    /** @type {{
     *   data: import('./$types').PageData,
     *   form: import('./$types').ActionData
     * }} */
    let { data, form } = $props();

    let showPassword = $state(false);
    let showConfirmPassword = $state(false);

    onMount(() => {
        if (data.signupComplete) {
            const timer = setTimeout(() => {
                window.location.replace('/login');
            }, 2500);

            return () => clearTimeout(timer);
        }
    });

    const inputClass =
        'w-full rounded-lg border border-control bg-surface px-4 py-3 text-sm text-ink';

    const toggleClass =
        'absolute inset-y-0 right-4 cursor-pointer text-xs font-medium text-muted hover:text-ink';
</script>

<svelte:head>
    <title>Sign up — LiteraWeave</title>
</svelte:head>

{#if data.signupComplete}
    <div
        role="status"
        class="signup-toast fixed top-6 right-6 z-50
               max-w-sm rounded-lg border border-line
               bg-hover px-6 py-4 text-sm shadow-lg"
    >
        <p class="font-medium text-ink">
            Signup complete.
        </p>

        <p class="mt-1 text-muted">
            Redirecting to login...
        </p>
    </div>
{/if}

<section
    class="mx-auto flex min-h-[75vh] max-w-md
           flex-col justify-center px-6 py-16"
>
    <h1 class="font-serif text-4xl tracking-tight text-ink">
        Create an account.
    </h1>

    <p class="mt-3 text-sm leading-relaxed text-muted">
        Discover literature and manage your research in one place.
    </p>

    {#if data.signupComplete}
        <a
            href="/login"
            class="mt-8 cursor-pointer rounded-lg bg-primary
                   px-5 py-3 text-center text-sm font-medium
                   text-primary-ink hover:bg-primary-hover"
        >
            Continue to login
        </a>
    {:else}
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
                        autocomplete="new-password"
                        minlength="8"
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

            <div>
                <label
                    for="confirmPassword"
                    class="mb-2 block text-sm text-ink"
                >
                    Confirm password
                </label>

                <div class="relative">
                    <input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        autocomplete="new-password"
                        minlength="8"
                        maxlength="72"
                        required
                        class={[inputClass, 'pr-20']}
                    />

                    <button
                        type="button"
                        onclick={() => showConfirmPassword = !showConfirmPassword}
                        aria-label={showConfirmPassword
                            ? 'Hide confirmation password'
                            : 'Show confirmation password'}
                        class={toggleClass}
                    >
                        {showConfirmPassword ? 'Hide' : 'Show'}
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
                Create account
            </button>
        </form>
    {/if}

    <div class="my-8 border-t border-line"></div>

    <p class="text-center text-sm text-muted">
        Already have an account?

        <a
            href="/login"
            class="font-medium text-ink underline underline-offset-4"
        >
            Log in
        </a>
    </p>
</section>

<style>
    @media (prefers-reduced-motion: no-preference) {
        .signup-toast {
            animation: toast-in 250ms ease-out;
        }

        @keyframes toast-in {
            from {
                opacity: 0;
                transform: translateY(-10px);
            }

            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    }
</style>
