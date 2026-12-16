begin;

-- Preserve the production routine's identity, quota and duplicate-person checks.
-- Only replace its event-count and category rules.
do $$
declare
  body text := replace(pg_get_functiondef('public.create_af2k27_registration_rows(uuid,jsonb)'::regprocedure), chr(13), '');
  start_pos integer := strpos(body, '  if v_flagship_count > 0');
  end_pos integer := strpos(body, '  -- The same email may be reused');
begin
  if start_pos = 0 or end_pos <= start_pos or strpos(body,'v_event_count > 2') = 0 then
    raise exception 'Unrecognized registration routine. Check event rules before migrating.';
  end if;
  body := left(body,start_pos-1) || $rules$
  if v_technical_count > 1 or v_non_technical_count > 1 then
    raise exception 'Choose up to one regular Technical and one regular Non-Technical event.';
  end if;
$rules$ || substr(body,end_pos);
  body := replace(body, 'v_event_count > 2', 'v_event_count > 4');
  body := regexp_replace(body, '(if v_event_count < 1 or v_event_count > 4 then\s+raise exception )''[^'']+''',
    '\1''Choose between one and four events.''');
  body := replace(body,'if v_is_flagship then','if v_is_flagship or v_event_id = ''palace-arcade-draft'' then');
  execute body;
end;
$$;

update public.symposium_settings set flagship_event_exclusive = false where id = 'AF2K27';
create or replace function private.validate_af2k27_registration_event_rules()
returns trigger language plpgsql security definer set search_path = pg_catalog as $$
declare
  reg uuid := case when tg_op = 'DELETE' then old.registration_id else new.registration_id end;
begin
  if exists (
    select e.category from public.event_entries ee join public.events e on e.id = ee.event_id
    cross join public.symposium_settings s
    where ee.registration_id = reg and s.id = 'AF2K27' and not e.is_flagship and e.id <> 'palace-arcade-draft'
    group by e.category,s.max_technical_events,s.max_non_technical_events
    having count(*) > case when e.category = 'TECHNICAL' then coalesce(s.max_technical_events,1)
                           else coalesce(s.max_non_technical_events,1) end
  ) then raise exception 'Too many regular events in the same category.'; end if;
  return null;
end;
$$;

create function private.validate_af2k27_contact() returns trigger language plpgsql set search_path = pg_catalog as $$
declare
  name text := btrim(regexp_replace(new.full_name, '[[:space:]]+', ' ', 'g'));
  phone text := regexp_replace(btrim(new.phone), '[ ()-]', '', 'g');
begin
  if name is null or length(name) not between 2 and 100
    or name collate "und-x-icu" !~ '^[[:alpha:]]'
    or length(regexp_replace(name collate "und-x-icu", '[^[:alpha:]]', '', 'g')) < 2
    or translate(name, U&'.''\2019-', '') collate "und-x-icu" ~ '[[:digit:][:punct:][:cntrl:]]'
    then raise exception 'Enter a valid full name (2 to 100 characters).'; end if;
  if phone is null or phone !~ '^\+?[0-9]{10,15}$' then
    raise exception 'Enter a phone number with 10 to 15 digits.';
  end if;
  new.full_name := name;
  new.phone := phone;
  return new;
end;
$$;
create trigger validate_registration_contact before insert or update of full_name,phone
on public.registration_participants for each row execute function private.validate_af2k27_contact();

-- Only the existing payments_admin_all update policy permits browser updates.
grant update(status) on public.payments to authenticated;
drop trigger if exists trg_verify_online_payment_against_bank on public.payments;
create function private.record_manual_payment_review() returns trigger
language plpgsql security definer set search_path = pg_catalog as $$
begin
  if new.status = old.status then return new; end if;
  if current_setting('role',true) in ('service_role','authenticated','anon') and not public.af2k27_is_admin() then
    raise exception 'Admin review required.' using errcode = '42501';
  end if;
  if new.status = 'PAID' then
    if new.method = 'ONLINE' and coalesce(new.provider_payment_id,'') !~ '^[0-9]{12}$' then
      raise exception 'Enter the 12-digit UTR before approving an online payment.';
    end if;
    new.paid_at := now();
  elsif new.status in ('PENDING','PENDING_ONSPOT') then
    new.paid_at := null;
  end if;
  insert into public.admin_audit_logs(actor_id, action, target_table,target_id,details)
    values(auth.uid(),'PAYMENT_REVIEW','payments',new.id::text,
      jsonb_build_object('from',old.status,'to',new.status,'registration_id',new.registration_id));
  return new;
end;
$$;
create trigger record_manual_payment_review before update of status on public.payments
for each row execute function private.record_manual_payment_review();

alter policy "Protect manual review screenshot reads" on storage.objects
using (bucket_id <> 'manual-payment-proofs' or public.af2k27_is_admin());
create policy "Admin payment screenshot review" on storage.objects for select to authenticated
using (bucket_id in ('manual-payment-proofs','payment-proofs') and public.af2k27_is_admin());

commit;
