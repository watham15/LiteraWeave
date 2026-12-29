-- Saved publications

create table public.library_items (
    user_id uuid not null
        references auth.users(id) on delete cascade,

    work_id text not null,

    metadata jsonb not null,

    bookmarked_at timestamptz,

    created_at timestamptz not null default now(),

    primary key (user_id, work_id),

    check (work_id ~ '^https://openalex[.]org/W[0-9]{1,20}$'),

    check (jsonb_typeof(metadata) = 'object'),

    check (octet_length(metadata::text) <= 65536)
);


-- User-created folders

create table public.library_folders (
    user_id uuid not null
        references auth.users(id) on delete cascade,

    id uuid not null default gen_random_uuid(),

    name text not null,

    name_key text generated always as (lower(name)) stored,

    created_at timestamptz not null default now(),

    primary key (user_id, id),

    unique (user_id, name_key),

    check (name = btrim(name)),

    check (char_length(name) between 1 and 50),

    check (lower(name) <> 'bookmarks')
);


-- User-created tags

create table public.library_tags (
    user_id uuid not null
        references auth.users(id) on delete cascade,

    id uuid not null default gen_random_uuid(),

    name text not null,

    name_key text generated always as (lower(name)) stored,

    created_at timestamptz not null default now(),

    primary key (user_id, id),

    unique (user_id, name_key),

    check (name = btrim(name)),

    check (char_length(name) between 1 and 50)
);


-- Publication-folder relationships

create table public.library_item_folders (
    user_id uuid not null,
    work_id text not null,
    folder_id uuid not null,

    added_at timestamptz not null default now(),

    primary key (user_id, work_id, folder_id),

    foreign key (user_id, work_id)
        references public.library_items(user_id, work_id)
        on delete cascade,

    foreign key (user_id, folder_id)
        references public.library_folders(user_id, id)
        on delete cascade
);


-- Publication-tag relationships

create table public.library_item_tags (
    user_id uuid not null,
    work_id text not null,
    tag_id uuid not null,

    primary key (user_id, work_id, tag_id),

    foreign key (user_id, work_id)
        references public.library_items(user_id, work_id)
        on delete cascade,

    foreign key (user_id, tag_id)
        references public.library_tags(user_id, id)
        on delete cascade
);


-- Indexes

create index library_bookmarks_idx
on public.library_items (user_id, bookmarked_at desc)
where bookmarked_at is not null;

create index library_folders_lookup_idx
on public.library_item_folders (user_id, folder_id);

create index library_tags_lookup_idx
on public.library_item_tags (user_id, tag_id);


-- Row Level Security

do $$
declare
    table_name text;
begin
    foreach table_name in array array[
        'library_items',
        'library_folders',
        'library_tags',
        'library_item_folders',
        'library_item_tags'
    ]
    loop
        execute format(
            'alter table public.%I enable row level security',
            table_name
        );

        execute format(
            'revoke all on table public.%I from anon, public',
            table_name
        );

        execute format(
            'grant select, insert, update, delete
             on public.%I to authenticated',
            table_name
        );

        execute format(
            'create policy owner_access
             on public.%I
             for all
             to authenticated
             using ((select auth.uid()) = user_id)
             with check ((select auth.uid()) = user_id)',
            table_name
        );
    end loop;
end;
$$;


-- Atomic publication management

create function public.set_library_membership(
    p_work_id text,
    p_kind text,
    p_enabled boolean,
    p_target_id uuid default null,
    p_metadata jsonb default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
    current_user_id uuid := auth.uid();
begin
    if current_user_id is null then
        raise exception 'Authentication required';
    end if;

    if p_kind is null
       or p_kind not in ('bookmark', 'folder', 'tag')
       or p_enabled is null then
        raise exception 'Invalid operation';
    end if;

    if p_kind in ('folder', 'tag')
       and p_target_id is null then
        raise exception 'Target required';
    end if;

    if p_enabled then
        insert into public.library_items (
            user_id,
            work_id,
            metadata
        )
        values (
            current_user_id,
            p_work_id,
            p_metadata
        )
        on conflict (user_id, work_id) do nothing;
    end if;

    perform 1
    from public.library_items
    where user_id = current_user_id
      and work_id = p_work_id
    for update;

    if not found then
        return;
    end if;

    if p_kind = 'bookmark' then
        update public.library_items
        set bookmarked_at = case
            when p_enabled then
                coalesce(bookmarked_at, now())
            else null
        end
        where user_id = current_user_id
          and work_id = p_work_id;

    elsif p_kind = 'folder' then
        if p_enabled then
            insert into public.library_item_folders (
                user_id,
                work_id,
                folder_id
            )
            values (
                current_user_id,
                p_work_id,
                p_target_id
            )
            on conflict do nothing;
        else
            delete from public.library_item_folders
            where user_id = current_user_id
              and work_id = p_work_id
              and folder_id = p_target_id;
        end if;

    elsif p_kind = 'tag' then
        if p_enabled then
            insert into public.library_item_tags (
                user_id,
                work_id,
                tag_id
            )
            values (
                current_user_id,
                p_work_id,
                p_target_id
            )
            on conflict do nothing;
        else
            delete from public.library_item_tags
            where user_id = current_user_id
              and work_id = p_work_id
              and tag_id = p_target_id;
        end if;
    end if;

    -- Remove publications which are no longer saved anywhere.

    delete from public.library_items as item
    where item.user_id = current_user_id
      and item.work_id = p_work_id
      and item.bookmarked_at is null
      and not exists (
          select 1
          from public.library_item_folders as folder
          where folder.user_id = item.user_id
            and folder.work_id = item.work_id
      )
      and not exists (
          select 1
          from public.library_item_tags as tag
          where tag.user_id = item.user_id
            and tag.work_id = item.work_id
      );
end;
$$;

revoke execute on function public.set_library_membership(
    text, text, boolean, uuid, jsonb
) from public, anon;

grant execute on function public.set_library_membership(
    text, text, boolean, uuid, jsonb
) to authenticated;
