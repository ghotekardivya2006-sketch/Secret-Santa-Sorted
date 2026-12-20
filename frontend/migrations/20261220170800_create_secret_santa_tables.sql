create schema private;

create table public.secret_santa_groups (
  id uuid primary key default gen_random_uuid(),
  organizer_id text not null default auth.uid()
    references auth."user"(id) on delete cascade,
  name text not null,
  description text not null default '',
  exchange_date date not null,
  budget_min numeric(12, 2) not null,
  budget_max numeric(12, 2) not null,
  currency text not null default 'INR',
  invitation_code text not null unique,
  status text not null default 'upcoming',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint secret_santa_groups_name_check
    check (char_length(btrim(name)) between 1 and 70),
  constraint secret_santa_groups_description_check
    check (char_length(description) <= 300),
  constraint secret_santa_groups_budget_check
    check (budget_min >= 0 and budget_max >= budget_min),
  constraint secret_santa_groups_currency_check
    check (currency = 'INR'),
  constraint secret_santa_groups_status_check
    check (status in ('upcoming', 'completed'))
);

create table public.secret_santa_memberships (
  group_id uuid not null references public.secret_santa_groups(id) on delete cascade,
  user_id text not null default auth.uid()
    references auth."user"(id) on delete cascade,
  role text not null,
  display_name text not null,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id),
  constraint secret_santa_memberships_role_check
    check (role in ('owner', 'member'))
);

create table public.secret_santa_assignments (
  group_id uuid not null references public.secret_santa_groups(id) on delete cascade,
  giver_id text not null references auth."user"(id) on delete cascade,
  recipient_id text not null references auth."user"(id) on delete cascade,
  recipient_name text not null,
  created_at timestamptz not null default now(),
  primary key (group_id, giver_id),
  unique (group_id, recipient_id),
  constraint secret_santa_assignments_no_self check (giver_id <> recipient_id)
);

create table public.secret_santa_restrictions (
  group_id uuid not null references public.secret_santa_groups(id) on delete cascade,
  giver_id text not null references auth."user"(id) on delete cascade,
  recipient_id text not null references auth."user"(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (group_id, giver_id, recipient_id),
  constraint secret_santa_restrictions_no_self check (giver_id <> recipient_id)
);

create table public.secret_santa_profiles (
  user_id text primary key references auth."user"(id) on delete cascade,
  interests text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.secret_santa_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references auth."user"(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  group_id uuid references public.secret_santa_groups(id) on delete cascade,
  is_read boolean not null default false,
  dedupe_key text,
  created_at timestamptz not null default now(),
  unique (user_id, dedupe_key)
);

create index secret_santa_groups_organizer_idx
  on public.secret_santa_groups (organizer_id);
create index secret_santa_groups_exchange_date_idx
  on public.secret_santa_groups (exchange_date);
create index secret_santa_memberships_user_idx
  on public.secret_santa_memberships (user_id, joined_at desc);
create index secret_santa_assignments_recipient_idx
  on public.secret_santa_assignments (group_id, recipient_id);
create index secret_santa_notifications_user_idx
  on public.secret_santa_notifications (user_id, created_at desc);

create function private.secret_santa_member_group_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.group_id
  from public.secret_santa_memberships m
  where m.user_id = (select auth.uid())
$$;

grant usage on schema private to authenticated;
grant execute on function private.secret_santa_member_group_ids() to authenticated;

alter table public.secret_santa_groups enable row level security;
alter table public.secret_santa_memberships enable row level security;
alter table public.secret_santa_assignments enable row level security;
alter table public.secret_santa_profiles enable row level security;
alter table public.secret_santa_notifications enable row level security;

create policy "secret_santa_groups_member_select"
  on public.secret_santa_groups for select to authenticated
  using (id in (select private.secret_santa_member_group_ids()));

create policy "secret_santa_groups_organizer_update"
  on public.secret_santa_groups for update to authenticated
  using (organizer_id = (select auth.uid()))
  with check (organizer_id = (select auth.uid()));

create policy "secret_santa_memberships_member_select"
  on public.secret_santa_memberships for select to authenticated
  using (group_id in (select private.secret_santa_member_group_ids()));

create policy "secret_santa_memberships_delete_own"
  on public.secret_santa_memberships for delete to authenticated
  using (
    user_id = (select auth.uid())
    and role <> 'owner'
  );

create policy "secret_santa_assignments_own_select"
  on public.secret_santa_assignments for select to authenticated
  using (giver_id = (select auth.uid()));

create policy "secret_santa_profiles_own_select"
  on public.secret_santa_profiles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "secret_santa_profiles_own_insert"
  on public.secret_santa_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "secret_santa_profiles_own_update"
  on public.secret_santa_profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "secret_santa_notifications_own_select"
  on public.secret_santa_notifications for select to authenticated
  using (user_id = (select auth.uid()));

create policy "secret_santa_notifications_own_update"
  on public.secret_santa_notifications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "secret_santa_notifications_own_delete"
  on public.secret_santa_notifications for delete to authenticated
  using (user_id = (select auth.uid()));

grant select, update on public.secret_santa_groups to authenticated;
grant select, delete on public.secret_santa_memberships to authenticated;
grant select on public.secret_santa_assignments to authenticated;
grant select, insert, update on public.secret_santa_profiles to authenticated;
grant select, update, delete on public.secret_santa_notifications to authenticated;

create function public.create_secret_santa_group(
  p_name text,
  p_description text default '',
  p_exchange_date date default null,
  p_budget_min numeric default null,
  p_budget_max numeric default null,
  p_currency text default 'INR'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_display_name text;
  v_name text := btrim(p_name);
  v_description text := btrim(coalesce(p_description, ''));
  v_group_id uuid := gen_random_uuid();
  v_invitation_code text;
  v_created_at timestamptz := clock_timestamp();
  v_attempt integer;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;

  if char_length(v_name) < 1 or char_length(v_name) > 70 then
    raise exception using errcode = '22023', message = 'Group name must be between 1 and 70 characters.';
  end if;
  if char_length(v_description) > 300 then
    raise exception using errcode = '22023', message = 'Description must be 300 characters or fewer.';
  end if;
  if p_exchange_date is null or p_exchange_date < current_date then
    raise exception using errcode = '22023', message = 'Exchange date must be today or a future date.';
  end if;
  if p_budget_min is null or p_budget_max is null
    or p_budget_min < 0 or p_budget_max < p_budget_min then
    raise exception using errcode = '22023', message = 'Enter a valid minimum and maximum budget.';
  end if;
  if p_currency <> 'INR' then
    raise exception using errcode = '22023', message = 'The supported currency is INR.';
  end if;

  select coalesce(u.name, 'Member')
  into v_display_name
  from auth."user" u
  where u.id = v_user_id;

  for v_attempt in 1..10 loop
    v_invitation_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
    begin
      insert into public.secret_santa_groups (
        id,
        organizer_id,
        name,
        description,
        exchange_date,
        budget_min,
        budget_max,
        currency,
        invitation_code,
        status,
        created_at,
        updated_at
      )
      values (
        v_group_id,
        v_user_id,
        v_name,
        v_description,
        p_exchange_date,
        p_budget_min,
        p_budget_max,
        p_currency,
        v_invitation_code,
        'upcoming',
        v_created_at,
        v_created_at
      );
      exit;
    exception when unique_violation then
      if v_attempt = 10 then
        raise exception using errcode = '23505', message = 'Could not generate a unique invitation code.';
      end if;
    end;
  end loop;

  insert into public.secret_santa_memberships (
    group_id,
    user_id,
    role,
    display_name,
    joined_at
  )
  values (
    v_group_id,
    v_user_id,
    'owner',
    coalesce(v_display_name, 'Member'),
    v_created_at
  );

  insert into public.secret_santa_notifications (
    user_id,
    type,
    title,
    message,
    group_id,
    dedupe_key
  )
  values (
    v_user_id,
    'group_created',
    'Your group is ready',
    'Share your invitation code with at least two other members.',
    v_group_id,
    'group_created:' || v_group_id::text
  );

  return jsonb_build_object(
    'group', jsonb_build_object(
      'groupId', v_group_id,
      'name', v_name,
      'description', v_description,
      'exchangeDate', p_exchange_date,
      'giftBudget', jsonb_build_object(
        'currency', p_currency,
        'minimum', p_budget_min,
        'maximum', p_budget_max
      ),
      'status', 'upcoming',
      'memberCount', 1,
      'role', 'owner',
      'createdAt', v_created_at
    ),
    'invitationCode', v_invitation_code
  );
end;
$$;

grant execute on function public.create_secret_santa_group(
  text,
  text,
  date,
  numeric,
  numeric,
  text
) to authenticated;

create function public.join_secret_santa_group(p_invitation_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_display_name text;
  v_code text := upper(regexp_replace(btrim(coalesce(p_invitation_code, '')), '\s+', '', 'g'));
  v_group_id uuid;
  v_organizer_id text;
  v_name text;
  v_description text;
  v_exchange_date date;
  v_budget_min numeric;
  v_budget_max numeric;
  v_currency text;
  v_status text;
  v_created_at timestamptz;
  v_already_member boolean := false;
  v_member_count integer;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;
  if char_length(v_code) < 1 then
    raise exception using errcode = '22023', message = 'Enter an invitation code.';
  end if;

  select
    g.id,
    g.organizer_id,
    g.name,
    g.description,
    g.exchange_date,
    g.budget_min,
    g.budget_max,
    g.currency,
    g.status,
    g.created_at
  into
    v_group_id,
    v_organizer_id,
    v_name,
    v_description,
    v_exchange_date,
    v_budget_min,
    v_budget_max,
    v_currency,
    v_status,
    v_created_at
  from public.secret_santa_groups g
  where g.invitation_code = v_code
  for update;

  if v_group_id is null then
    raise exception using errcode = 'P0002', message = 'No group was found for that invitation code.';
  end if;

  select coalesce(u.name, 'Member')
  into v_display_name
  from auth."user" u
  where u.id = v_user_id;

  if exists (
    select 1
    from public.secret_santa_memberships m
    where m.group_id = v_group_id and m.user_id = v_user_id
  ) then
    v_already_member := true;
  else
    insert into public.secret_santa_memberships (
      group_id,
      user_id,
      role,
      display_name
    )
    values (
      v_group_id,
      v_user_id,
      'member',
      coalesce(v_display_name, 'Member')
    );

    insert into public.secret_santa_notifications (
      user_id,
      type,
      title,
      message,
      group_id,
      dedupe_key
    )
    values (
      v_user_id,
      'membership_joined',
      'You joined a Secret Santa group',
      'You joined ' || v_name || '.',
      v_group_id,
      'membership_joined:' || v_group_id::text
    );

    insert into public.secret_santa_notifications (
      user_id,
      type,
      title,
      message,
      group_id,
      dedupe_key
    )
    values (
      v_organizer_id,
      'member_joined',
      'A new member joined',
      coalesce(v_display_name, 'A member') || ' joined ' || v_name || '.',
      v_group_id,
      'member_joined:' || v_group_id::text || ':' || v_user_id
    );
  end if;

  select count(*)::integer
  into v_member_count
  from public.secret_santa_memberships m
  where m.group_id = v_group_id;

  return jsonb_build_object(
    'groupId', v_group_id,
    'alreadyMember', v_already_member,
    'group', jsonb_build_object(
      'groupId', v_group_id,
      'name', v_name,
      'description', v_description,
      'exchangeDate', v_exchange_date,
      'giftBudget', jsonb_build_object(
        'currency', v_currency,
        'minimum', v_budget_min,
        'maximum', v_budget_max
      ),
      'status', v_status,
      'memberCount', v_member_count,
      'createdAt', v_created_at
    )
  );
end;
$$;

grant execute on function public.join_secret_santa_group(text) to authenticated;

create function public.leave_secret_santa_group(p_group_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_role text;
  v_organizer_id text;
  v_name text;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;

  select m.role
  into v_role
  from public.secret_santa_memberships m
  where m.group_id = p_group_id and m.user_id = v_user_id;

  if v_role is null then
    raise exception using errcode = 'P0002', message = 'You are not a member of this group.';
  end if;
  if v_role = 'owner' then
    raise exception using errcode = '42501', message = 'The organizer cannot leave the group.';
  end if;

  select g.organizer_id, g.name
  into v_organizer_id, v_name
  from public.secret_santa_groups g
  where g.id = p_group_id;

  delete from public.secret_santa_memberships m
  where m.group_id = p_group_id and m.user_id = v_user_id;

  insert into public.secret_santa_notifications (
    user_id,
    type,
    title,
    message,
    group_id,
    dedupe_key
  )
  values (
    v_organizer_id,
    'member_left',
    'A member left',
    'A member left ' || v_name || '.',
    p_group_id,
    'member_left:' || p_group_id::text || ':' || v_user_id
  );

  return jsonb_build_object('groupId', p_group_id, 'left', true);
end;
$$;

grant execute on function public.leave_secret_santa_group(uuid) to authenticated;

create function public.get_secret_santa_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_total_groups integer;
  v_created_by_me integer;
  v_joined_groups integer;
  v_pending_assignments integer;
  v_upcoming_exchanges integer;
  v_recent_groups jsonb;
  v_recent_activity jsonb;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;

  select count(*)::integer
  into v_total_groups
  from public.secret_santa_memberships m
  where m.user_id = v_user_id;

  select count(*)::integer
  into v_created_by_me
  from public.secret_santa_groups g
  where g.organizer_id = v_user_id;

  select count(*)::integer
  into v_joined_groups
  from public.secret_santa_memberships m
  where m.user_id = v_user_id and m.role = 'member';

  select count(*)::integer
  into v_pending_assignments
  from public.secret_santa_memberships m
  join public.secret_santa_groups g on g.id = m.group_id
  where m.user_id = v_user_id
    and g.exchange_date >= current_date
    and not exists (
      select 1
      from public.secret_santa_assignments a
      where a.group_id = g.id
    );

  select count(*)::integer
  into v_upcoming_exchanges
  from public.secret_santa_memberships m
  join public.secret_santa_groups g on g.id = m.group_id
  where m.user_id = v_user_id and g.exchange_date >= current_date;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'groupId', recent.group_id,
      'name', recent.name,
      'description', recent.description,
      'exchangeDate', recent.exchange_date,
      'giftBudget', jsonb_build_object(
        'currency', recent.currency,
        'minimum', recent.budget_min,
        'maximum', recent.budget_max
      ),
      'status', recent.status,
      'memberCount', recent.member_count,
      'role', recent.role,
      'joinedAt', recent.joined_at
    )
  ), '[]'::jsonb)
  into v_recent_groups
  from (
    select
      g.id as group_id,
      g.name,
      g.description,
      g.exchange_date,
      g.currency,
      g.budget_min,
      g.budget_max,
      g.status,
      m.role,
      m.joined_at,
      (
        select count(*)::integer
        from public.secret_santa_memberships members
        where members.group_id = g.id
      ) as member_count
    from public.secret_santa_memberships m
    join public.secret_santa_groups g on g.id = m.group_id
    where m.user_id = v_user_id
    order by m.joined_at desc
    limit 5
  ) recent;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', activity.id,
      'type', activity.type,
      'title', activity.title,
      'message', activity.message,
      'groupId', activity.group_id,
      'isRead', activity.is_read,
      'createdAt', activity.created_at
    )
  ), '[]'::jsonb)
  into v_recent_activity
  from (
    select n.id, n.type, n.title, n.message, n.group_id, n.is_read, n.created_at
    from public.secret_santa_notifications n
    where n.user_id = v_user_id
    order by n.created_at desc
    limit 5
  ) activity;

  return jsonb_build_object(
    'totalGroups', v_total_groups,
    'createdByMe', v_created_by_me,
    'joinedGroups', v_joined_groups,
    'pendingAssignments', v_pending_assignments,
    'upcomingExchanges', v_upcoming_exchanges,
    'recentGroups', v_recent_groups,
    'recentActivity', v_recent_activity
  );
end;
$$;

grant execute on function public.get_secret_santa_dashboard() to authenticated;

create function public.get_secret_santa_group_details(p_group_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_role text;
  v_members jsonb;
  v_assignment_count integer;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;

  select m.role
  into v_role
  from public.secret_santa_memberships m
  where m.group_id = p_group_id and m.user_id = v_user_id;

  if v_role is null then
    raise exception using errcode = '42501', message = 'You are not a member of this group.';
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'userId', member.user_id,
      'displayName', member.display_name,
      'role', member.role,
      'joinedAt', member.joined_at
    )
  ), '[]'::jsonb)
  into v_members
  from (
    select m.user_id, m.display_name, m.role, m.joined_at
    from public.secret_santa_memberships m
    where m.group_id = p_group_id
    order by m.joined_at
  ) member;

  select count(*)::integer
  into v_assignment_count
  from public.secret_santa_assignments a
  where a.group_id = p_group_id;

  return (
    select jsonb_build_object(
      'groupId', g.id,
      'name', g.name,
      'description', g.description,
      'organizerId', g.organizer_id,
      'exchangeDate', g.exchange_date,
      'giftBudget', jsonb_build_object(
        'currency', g.currency,
        'minimum', g.budget_min,
        'maximum', g.budget_max
      ),
      'status', g.status,
      'memberCount', jsonb_array_length(v_members),
      'role', v_role,
      'members', v_members,
      'assignmentCount', v_assignment_count,
      'assignmentStatus', case when v_assignment_count > 0 then 'generated' else 'pending' end,
      'createdAt', g.created_at
    )
    from public.secret_santa_groups g
    where g.id = p_group_id
  );
end;
$$;

grant execute on function public.get_secret_santa_group_details(uuid) to authenticated;

create function public.generate_secret_santa_assignments(
  p_group_id uuid,
  p_restricted_pairs jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_organizer_id text;
  v_group_name text;
  v_member_count integer;
  v_ids text[];
  v_shuffled text[];
  v_valid boolean := false;
  v_attempt integer;
  v_index integer;
  v_giver_id text;
  v_recipient_id text;
  v_recipient_name text;
  v_restriction jsonb;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;

  select g.organizer_id, g.name
  into v_organizer_id, v_group_name
  from public.secret_santa_groups g
  where g.id = p_group_id;

  if v_organizer_id is null then
    raise exception using errcode = 'P0002', message = 'Group not found.';
  end if;
  if v_organizer_id <> v_user_id then
    raise exception using errcode = '42501', message = 'Only the organizer can generate assignments.';
  end if;
  perform 1
  from public.secret_santa_groups g
  where g.id = p_group_id
  for update;

  select count(*)::integer
  into v_member_count
  from public.secret_santa_memberships m
  where m.group_id = p_group_id;

  if v_member_count < 3 then
    raise exception using errcode = 'P0001', message = 'A group needs at least three members before assignments can be generated.';
  end if;

  if exists (
    select 1
    from public.secret_santa_assignments a
    where a.group_id = p_group_id
  ) then
    return jsonb_build_object(
      'groupId', p_group_id,
      'participantCount', v_member_count,
      'assignmentCount', v_member_count,
      'status', 'already_generated'
    );
  end if;

  if jsonb_typeof(p_restricted_pairs) <> 'array' then
    raise exception using errcode = '22023', message = 'Pairing restrictions must be a JSON array.';
  end if;

  for v_restriction in select value from jsonb_array_elements(p_restricted_pairs)
  loop
    v_giver_id := v_restriction->>'giver_id';
    v_recipient_id := v_restriction->>'recipient_id';
    if v_giver_id is null or v_recipient_id is null or v_giver_id = v_recipient_id then
      raise exception using errcode = '22023', message = 'Each restriction needs two different members.';
    end if;
    if not exists (
      select 1
      from public.secret_santa_memberships m
      where m.group_id = p_group_id and m.user_id = v_giver_id
    ) or not exists (
      select 1
      from public.secret_santa_memberships m
      where m.group_id = p_group_id and m.user_id = v_recipient_id
    ) then
      raise exception using errcode = '22023', message = 'A restriction refers to a member outside this group.';
    end if;
  end loop;

  select array_agg(m.user_id order by m.user_id)
  into v_ids
  from public.secret_santa_memberships m
  where m.group_id = p_group_id;

  for v_attempt in 1..5000 loop
    select array_agg(m.user_id order by random())
    into v_shuffled
    from public.secret_santa_memberships m
    where m.group_id = p_group_id;

    v_valid := true;
    for v_index in 1..array_length(v_ids, 1)
    loop
      if v_ids[v_index] = v_shuffled[v_index] then
        v_valid := false;
        exit;
      end if;
      if exists (
        select 1
        from jsonb_array_elements(p_restricted_pairs) r
        where r->>'giver_id' = v_ids[v_index]
          and r->>'recipient_id' = v_shuffled[v_index]
      ) then
        v_valid := false;
        exit;
      end if;
    end loop;

    if v_valid then
      exit;
    end if;
  end loop;

  if not v_valid then
    raise exception using errcode = 'P0001', message = 'A complete assignment is not possible with these restrictions.';
  end if;

  for v_index in 1..array_length(v_ids, 1)
  loop
    v_giver_id := v_ids[v_index];
    v_recipient_id := v_shuffled[v_index];
    select m.display_name
    into v_recipient_name
    from public.secret_santa_memberships m
    where m.group_id = p_group_id and m.user_id = v_recipient_id;

    insert into public.secret_santa_assignments (
      group_id,
      giver_id,
      recipient_id,
      recipient_name
    )
    values (
      p_group_id,
      v_giver_id,
      v_recipient_id,
      v_recipient_name
    );

    insert into public.secret_santa_restrictions (
      group_id,
      giver_id,
      recipient_id
    )
    select p_group_id, r->>'giver_id', r->>'recipient_id'
    from jsonb_array_elements(p_restricted_pairs) r
    on conflict do nothing;
  end loop;

  insert into public.secret_santa_notifications (
    user_id,
    type,
    title,
    message,
    group_id,
    dedupe_key
  )
  select
    m.user_id,
    'assignment_generated',
    'Assignments are ready',
    'Secret Santa assignments were generated for ' || v_group_name || '.',
    p_group_id,
    'assignment_generated:' || p_group_id::text
  from public.secret_santa_memberships m
  where m.group_id = p_group_id
  on conflict (user_id, dedupe_key) do nothing;

  return jsonb_build_object(
    'groupId', p_group_id,
    'participantCount', v_member_count,
    'assignmentCount', v_member_count,
    'status', 'generated'
  );
end;
$$;

grant execute on function public.generate_secret_santa_assignments(uuid, jsonb) to authenticated;

create function public.get_secret_santa_my_assignment(p_group_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_recipient_id text;
  v_recipient_name text;
  v_recipient_interests text[];
  v_group_name text;
  v_exchange_date date;
  v_budget_min numeric;
  v_budget_max numeric;
  v_currency text;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;

  if not exists (
    select 1
    from public.secret_santa_memberships m
    where m.group_id = p_group_id and m.user_id = v_user_id
  ) then
    raise exception using errcode = '42501', message = 'You are not a member of this group.';
  end if;

  select
    a.recipient_id,
    a.recipient_name,
    g.name,
    g.exchange_date,
    g.budget_min,
    g.budget_max,
    g.currency
  into
    v_recipient_id,
    v_recipient_name,
    v_group_name,
    v_exchange_date,
    v_budget_min,
    v_budget_max,
    v_currency
  from public.secret_santa_assignments a
  join public.secret_santa_groups g on g.id = a.group_id
  where a.group_id = p_group_id and a.giver_id = v_user_id;

  if v_recipient_id is null then
    raise exception using errcode = 'P0002', message = 'No assignment is ready for this group.';
  end if;

  select coalesce(p.interests, '{}')
  into v_recipient_interests
  from public.secret_santa_profiles p
  where p.user_id = v_recipient_id;

  return jsonb_build_object(
    'groupId', p_group_id,
    'groupName', v_group_name,
    'recipientName', v_recipient_name,
    'recipientInterests', coalesce(v_recipient_interests, '{}'::text[]),
    'giftBudget', jsonb_build_object(
      'currency', v_currency,
      'minimum', v_budget_min,
      'maximum', v_budget_max
    ),
    'exchangeDate', v_exchange_date
  );
end;
$$;

grant execute on function public.get_secret_santa_my_assignment(uuid) to authenticated;

create function public.refresh_secret_santa_notifications()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_inserted integer;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;

  insert into public.secret_santa_notifications (
    user_id,
    type,
    title,
    message,
    group_id,
    dedupe_key
  )
  select
    v_user_id,
    'upcoming_exchange',
    'Upcoming exchange',
    'Your exchange for ' || g.name || ' is coming up.',
    g.id,
    'upcoming_exchange:' || g.id::text || ':' || g.exchange_date::text
  from public.secret_santa_memberships m
  join public.secret_santa_groups g on g.id = m.group_id
  where m.user_id = v_user_id
    and g.exchange_date between current_date and current_date + interval '7 days'
  on conflict (user_id, dedupe_key) do nothing;

  get diagnostics v_inserted = row_count;

  return jsonb_build_object('created', v_inserted);
end;
$$;

grant execute on function public.refresh_secret_santa_notifications() to authenticated;

create function public.clear_secret_santa_notifications()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id text := (select auth.uid());
  v_deleted integer;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;

  delete from public.secret_santa_notifications n
  where n.user_id = v_user_id;

  get diagnostics v_deleted = row_count;
  return jsonb_build_object('deleted', v_deleted);
end;
$$;

grant execute on function public.clear_secret_santa_notifications() to authenticated;
