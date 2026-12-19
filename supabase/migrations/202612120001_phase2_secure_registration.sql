-- AF2K27 Phase 2: secure, atomic registration submission
-- Apply after 202612110001_phase1_initial_schema.sql.
-- Run in Supabase SQL Editor. Never put the service_role key in the browser.

begin;

-- The Phase 1 trigger counts registration rows, not unique people. Remove it:
-- quota is now checked atomically by submit_af2k27_registration(), after taking
-- a college+department advisory transaction lock and before any inserts.
drop trigger if exists enforce_af2k27_department_quota on public.registrations;

create or replace function public.submit_af2k27_registration(
  p_created_by uuid,
  p_payload jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_college text;
  v_department text;
  v_payment_method public.af2k27_payment_method;
  v_registration_type public.af2k27_registration_type;
  v_registration_id uuid;
  v_registration_code text;
  v_event jsonb;
  v_event_id text;
  v_event_entry_id uuid;
  v_category public.af2k27_event_category;
  v_is_flagship boolean;
  v_min_size integer;
  v_max_size integer;
  v_roster_count integer;
  v_event_count integer;
  v_technical_count integer := 0;
  v_non_technical_count integer := 0;
  v_flagship_count integer := 0;
  v_unique_participant_count integer;
  v_existing_unique_count integer;
  v_limit integer;
  v_fee numeric(10,2);
  v_amount numeric(10,2);
  v_payment_status public.af2k27_payment_status;
  v_email text;
begin
  if p_created_by is null then
    raise exception 'Authentication is required.' using errcode = '28000';
  end if;

  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    raise exception 'Invalid registration payload.' using errcode = '22023';
  end if;

  v_college := nullif(btrim(p_payload ->> 'college_name'), '');
  v_department := nullif(btrim(p_payload ->> 'department_name'), '');

  if v_college is null or v_department is null then
    raise exception 'College and department are required.' using errcode = '22023';
  end if;

  if jsonb_typeof(p_payload -> 'events') is distinct from 'array' then
    raise exception 'Choose at least one event.' using errcode = '22023';
  end if;

  v_event_count := jsonb_array_length(p_payload -> 'events');
  if v_event_count < 1 or v_event_count > 2 then
    raise exception 'Select one flagship event, or one Technical and one Non-Technical event.' using errcode = '23514';
  end if;

  if lower(coalesce(p_payload ->> 'payment_method', '')) = 'online' then
    v_payment_method := 'ONLINE';
    v_payment_status := 'PENDING';
  elsif lower(coalesce(p_payload ->> 'payment_method', '')) in ('onspot', 'on_spot') then
    v_payment_method := 'ON_SPOT';
    v_payment_status := 'PENDING_ONSPOT';
  else
    raise exception 'Choose a valid payment method.' using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.symposium_settings s
    where s.id = 'AF2K27' and s.registrations_open = true
  ) then
    raise exception 'AnalytixFest registration is currently closed.' using errcode = '23514';
  end if;

  -- Serialize quota checks for the same normalized college+department.
  perform pg_advisory_xact_lock(
    hashtextextended(
      lower(regexp_replace(btrim(v_college), '\s+', ' ', 'g')) || '|' ||
      lower(regexp_replace(btrim(v_department), '\s+', ' ', 'g')),
      0
    )
  );

  -- Validate every event, category limit, flagship exclusivity, and roster size.
  for v_event in
    select value from jsonb_array_elements(p_payload -> 'events')
  loop
    if jsonb_typeof(v_event) <> 'object' then
      raise exception 'Invalid event selection.' using errcode = '22023';
    end if;

    v_event_id := nullif(btrim(v_event ->> 'event_id'), '');
    if v_event_id is null then
      raise exception 'An event identifier is missing.' using errcode = '22023';
    end if;

    select e.category, e.is_flagship, e.min_team_size, e.max_team_size
      into v_category, v_is_flagship, v_min_size, v_max_size
    from public.events e
    where e.id = v_event_id and e.is_active = true;

    if not found then
      raise exception 'Event "%" is unavailable or inactive.', v_event_id using errcode = '23514';
    end if;

    if jsonb_typeof(v_event -> 'participants') is distinct from 'array' then
      raise exception 'Each selected event needs a participant roster.' using errcode = '22023';
    end if;

    v_roster_count := jsonb_array_length(v_event -> 'participants');
    if v_roster_count < v_min_size or v_roster_count > v_max_size then
      raise exception 'Event "%" requires % to % participants; received %.',
        v_event_id, v_min_size, v_max_size, v_roster_count using errcode = '23514';
    end if;

    if v_is_flagship then
      v_flagship_count := v_flagship_count + 1;
    elsif v_category = 'TECHNICAL' then
      v_technical_count := v_technical_count + 1;
    else
      v_non_technical_count := v_non_technical_count + 1;
    end if;

    -- Every roster entry needs a name and a syntactically plausible email.
    if exists (
      select 1
      from jsonb_array_elements(v_event -> 'participants') p
      where nullif(btrim(p.value ->> 'full_name'), '') is null
         or nullif(btrim(p.value ->> 'email'), '') is null
         or (p.value ->> 'email') !~* '^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$'
    ) then
      raise exception 'Every participant must have a valid email and full name.' using errcode = '22023';
    end if;

    -- Do not count the same email twice inside one event roster.
    if exists (
      select lower(btrim(p.value ->> 'email'))
      from jsonb_array_elements(v_event -> 'participants') p
      group by lower(btrim(p.value ->> 'email'))
      having count(*) > 1
    ) then
      raise exception 'A participant email is duplicated within event "%".', v_event_id using errcode = '23514';
    end if;
  end loop;

  if exists (
    select 1
    from jsonb_array_elements(p_payload -> 'events') a
    join jsonb_array_elements(p_payload -> 'events') b
      on (a.value ->> 'event_id') = (b.value ->> 'event_id')
    where a.ordinality < b.ordinality
  ) then
    raise exception 'An event cannot be selected more than once.' using errcode = '23514';
  end if;

  if v_flagship_count > 0 and (v_event_count <> 1 or v_flagship_count <> 1) then
    raise exception 'The flagship event must be selected on its own.' using errcode = '23514';
  end if;

  if v_flagship_count = 0 and (v_technical_count <> 1 or v_non_technical_count <> 1) then
    raise exception 'Select exactly one Technical and one Non-Technical event.' using errcode = '23514';
  end if;

  -- The same email may be reused across the two event rosters, but it must
  -- identify the same person. Conflicting names for one email are rejected.
  if exists (
    with roster_people as (
      select lower(btrim(p.value ->> 'email')) as email,
             lower(regexp_replace(btrim(p.value ->> 'full_name'), '\s+', ' ', 'g')) as full_name
      from jsonb_array_elements(p_payload -> 'events') e
      cross join lateral jsonb_array_elements(e.value -> 'participants') p
    )
    select email
    from roster_people
    group by email
    having count(distinct full_name) > 1
  ) then
    raise exception 'The same email has conflicting participant names across event rosters.' using errcode = '23514';
  end if;

  select count(distinct lower(btrim(p.value ->> 'email')))
    into v_unique_participant_count
  from jsonb_array_elements(p_payload -> 'events') e
  cross join lateral jsonb_array_elements(e.value -> 'participants') p;

  if v_unique_participant_count < 1 then
    raise exception 'At least one participant is required.' using errcode = '23514';
  end if;

  select s.department_registration_limit, s.registration_fee_per_participant
    into v_limit, v_fee
  from public.symposium_settings s
  where s.id = 'AF2K27';

  -- Count unique participant identities across all non-cancelled registrations
  -- in this exact college+department, not registration rows.
  select count(distinct lower(btrim(rp.email)))
    into v_existing_unique_count
  from public.registrations r
  join public.registration_participants rp on rp.registration_id = r.id
  where r.status <> 'CANCELLED'
    and lower(regexp_replace(btrim(r.college_name), '\s+', ' ', 'g')) =
        lower(regexp_replace(btrim(v_college), '\s+', ' ', 'g'))
    and lower(regexp_replace(btrim(r.department_name), '\s+', ' ', 'g')) =
        lower(regexp_replace(btrim(v_department), '\s+', ' ', 'g'))
    and nullif(btrim(rp.email), '') is not null;

  -- Count only genuinely new people; people already registered under this
  -- department do not consume quota again if they join another event.
  select count(*)
    into v_roster_count
  from (
    select distinct lower(btrim(p.value ->> 'email')) as email
    from jsonb_array_elements(p_payload -> 'events') e
    cross join lateral jsonb_array_elements(e.value -> 'participants') p
  ) incoming
  where not exists (
    select 1
    from public.registrations r
    join public.registration_participants rp on rp.registration_id = r.id
    where r.status <> 'CANCELLED'
      and lower(regexp_replace(btrim(r.college_name), '\s+', ' ', 'g')) =
          lower(regexp_replace(btrim(v_college), '\s+', ' ', 'g'))
      and lower(regexp_replace(btrim(r.department_name), '\s+', ' ', 'g')) =
          lower(regexp_replace(btrim(v_department), '\s+', ' ', 'g'))
      and lower(btrim(rp.email)) = incoming.email
  );

  if v_existing_unique_count + v_roster_count > coalesce(v_limit, 26) then
    raise exception 'Department quota exceeded: % unique participants already registered, % new participant(s) requested, limit %.',
      v_existing_unique_count, v_roster_count, coalesce(v_limit, 26)
      using errcode = '23514';
  end if;

  v_registration_type :=
    case when v_unique_participant_count = 1
      then 'INDIVIDUAL'::public.af2k27_registration_type
      else 'TEAM'::public.af2k27_registration_type
    end;

  v_amount := v_fee * v_unique_participant_count;

  insert into public.registrations (
    created_by, college_name, department_name, registration_type, status
  )
  values (
    p_created_by, v_college, v_department, v_registration_type, 'SUBMITTED'
  )
  returning id, registration_code
    into v_registration_id, v_registration_code;

  -- One participant row per normalized email across the whole registration.
  -- First person in the first selected event is the primary participant.
  with roster_people as (
    select
      p.value,
      lower(btrim(p.value ->> 'email')) as normalized_email,
      e.ordinality as event_order,
      p.ordinality as participant_order
    from jsonb_array_elements(p_payload -> 'events') with ordinality e(value, ordinality)
    cross join lateral jsonb_array_elements(e.value -> 'participants') with ordinality p(value, ordinality)
  ),
  unique_people as (
    select distinct on (normalized_email)
      value, normalized_email, event_order, participant_order
    from roster_people
    order by normalized_email, event_order, participant_order
  )
  insert into public.registration_participants (
    registration_id, profile_id, full_name, email, phone,
    college_name, department_name, academic_year, is_primary
  )
  select
    v_registration_id,
    (select pr.id from public.profiles pr where lower(pr.email) = up.normalized_email limit 1),
    btrim(up.value ->> 'full_name'),
    lower(btrim(up.value ->> 'email')),
    nullif(btrim(up.value ->> 'phone'), ''),
    v_college,
    v_department,
    nullif(btrim(up.value ->> 'academic_year'), ''),
    (up.event_order = 1 and up.participant_order = 1)
  from unique_people up;

  -- Create each event entry and map its roster to the shared participant rows.
  for v_event in
    select value from jsonb_array_elements(p_payload -> 'events')
  loop
    v_event_id := btrim(v_event ->> 'event_id');

    insert into public.event_entries (registration_id, event_id)
    values (v_registration_id, v_event_id)
    returning id into v_event_entry_id;

    insert into public.event_entry_members (
      registration_id, event_entry_id, participant_id
    )
    select
      v_registration_id,
      v_event_entry_id,
      rp.id
    from jsonb_array_elements(v_event -> 'participants') p
    join public.registration_participants rp
      on rp.registration_id = v_registration_id
     and lower(rp.email) = lower(btrim(p.value ->> 'email'));
  end loop;

  insert into public.payments (
    registration_id, method, status, amount, currency, metadata
  )
  values (
    v_registration_id,
    v_payment_method,
    v_payment_status,
    v_amount,
    'INR',
    jsonb_build_object(
      'participant_count', v_unique_participant_count,
      'fee_per_participant', v_fee,
      'source', 'submit_af2k27_registration'
    )
  );

  return jsonb_build_object(
    'registration_id', v_registration_id,
    'registration_code', v_registration_code,
    'college_name', v_college,
    'department_name', v_department,
    'participant_count', v_unique_participant_count,
    'amount', v_amount,
    'currency', 'INR',
    'payment_method', v_payment_method,
    'payment_status', v_payment_status,
    'registration_status', 'SUBMITTED'
  );
end;
$$;

revoke all on function public.submit_af2k27_registration(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_af2k27_registration(uuid, jsonb) to service_role;

commit;
