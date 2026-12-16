begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('manual-payment-proofs', 'manual-payment-proofs', false, 5242880,
        array['image/png','image/jpeg','image/webp']);

create policy "Participants upload screenshots for their pending entries"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'manual-payment-proofs'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.registrations r join public.payments p on p.registration_id = r.id
    where r.id::text = (storage.foldername(name))[2] and r.created_by = auth.uid()
      and p.method = 'ONLINE' and p.status = 'PENDING'
  )
);

-- Keep submitted evidence private and immutable even if another bucket has broad policies.
create policy "Protect manual review screenshot reads" on storage.objects
as restrictive for select to anon, authenticated
using (bucket_id <> 'manual-payment-proofs');
create policy "Protect manual review screenshot edits" on storage.objects
as restrictive for update to anon, authenticated
using (bucket_id <> 'manual-payment-proofs') with check (bucket_id <> 'manual-payment-proofs');
create policy "Protect manual review screenshot deletions" on storage.objects
as restrictive for delete to anon, authenticated
using (bucket_id <> 'manual-payment-proofs');

-- Participant writes go through the registration and evidence functions.
revoke insert, update, delete on public.payments from public, anon, authenticated;

create function public.submit_manual_payment_proof(p_registration_id uuid, p_utr text, p_path text)
returns void language plpgsql security definer set search_path = pg_catalog
as $$
declare
  payment public.payments%rowtype;
begin
  select p.* into payment from public.payments p
  join public.registrations r on r.id = p.registration_id
  where r.id = p_registration_id and r.created_by = auth.uid() and p.method = 'ONLINE'
  for update of p;
  if not found or payment.status <> 'PENDING' then
    raise exception 'A pending online registration is required.';
  end if;
  if p_utr is null or p_utr !~ '^[0-9]{12}$' then
    raise exception 'Enter a 12-digit UTR.';
  end if;
  if not exists (
    select 1 from storage.objects o where o.bucket_id = 'manual-payment-proofs'
      and o.name = p_path and o.owner_id = auth.uid()::text
      and o.name ~ ('^' || auth.uid()::text || '/' || p_registration_id::text || '/[0-9a-f-]{36}\.(png|jpg|webp)$')
  ) then
    raise exception 'Upload a screenshot for this registration.';
  end if;
  if payment.metadata ->> 'proof_bucket' = 'manual-payment-proofs' then
    if payment.provider_payment_id = p_utr and payment.metadata ->> 'proof_screenshot_path' = p_path then
      return;
    end if;
    raise exception 'Payment proof already submitted for this entry.';
  end if;
  update public.payments set provider_payment_id = p_utr,
    metadata = coalesce(metadata, '{}'::jsonb) || jsonb_build_object(
      'proof_bucket', 'manual-payment-proofs', 'proof_screenshot_path', p_path, 'utr_submitted_at', now()
    )
  where id = payment.id;
end;
$$;
revoke all on function public.submit_manual_payment_proof(uuid,text,text) from public, anon;
grant execute on function public.submit_manual_payment_proof(uuid,text,text) to authenticated;

-- Phase 2 referenced ordinality without asking PostgreSQL to return it.
do $$
declare definition text := pg_get_functiondef('public.submit_af2k27_registration(uuid,jsonb)'::regprocedure);
begin
  if position('where a.ordinality < b.ordinality' in definition) > 0 then
    execute replace(replace(definition,
      'jsonb_array_elements(p_payload -> ''events'') a',
      'jsonb_array_elements(p_payload -> ''events'') with ordinality a'),
      'jsonb_array_elements(p_payload -> ''events'') b',
      'jsonb_array_elements(p_payload -> ''events'') with ordinality b');
  end if;
end;
$$;

commit;
