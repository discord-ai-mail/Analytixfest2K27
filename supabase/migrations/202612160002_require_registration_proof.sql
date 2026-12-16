begin;

-- Uploaded drafts belong to the signed-in account. Registration consumes the
-- object only after the roster and payment details have passed validation.
create policy "Upload payment proof before online registration"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'manual-payment-proofs'
  and name ~ ('^' || auth.uid()::text || '/draft/[0-9a-f-]{36}\.(png|jpg|webp)$')
);

create function public.af2k27_registration_fee()
returns numeric language sql stable security definer set search_path = pg_catalog
as $$ select registration_fee_per_participant from public.symposium_settings where id = 'AF2K27' $$;
revoke all on function public.af2k27_registration_fee() from public;
grant execute on function public.af2k27_registration_fee() to anon, authenticated;

alter function public.submit_af2k27_registration(uuid,jsonb) rename to create_af2k27_registration_rows;
revoke all on function public.create_af2k27_registration_rows(uuid,jsonb) from public, anon, authenticated, service_role;

create function public.submit_af2k27_registration(p_created_by uuid, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog
as $$
declare
  dept text := btrim(regexp_replace(p_payload ->> 'department_name', '[[:space:]]+', ' ', 'g'));
  online boolean := lower(p_payload ->> 'payment_method') = 'online';
  utr text := p_payload ->> 'utr';
  path text := p_payload ->> 'proof_path';
  saved jsonb;
  prior jsonb;
  fingerprint text := md5(p_payload::text);
begin
  if dept is null or length(dept) not between 5 and 80 then
    raise exception 'Enter the full department name (5 to 80 characters).';
  end if;
  if online then
    if utr is null or utr !~ '^[0-9]{12}$' then
      raise exception 'Enter the 12-digit UTR shown on your payment.';
    end if;
    perform 1 from storage.objects o where o.bucket_id = 'manual-payment-proofs'
      and o.name = path and o.owner_id = p_created_by::text
      and o.name ~ ('^' || p_created_by::text || '/draft/[0-9a-f-]{36}\.(png|jpg|webp)$')
      and (o.metadata ->> 'size')::bigint between 1 and 5242880;
    if not found then raise exception 'Upload a payment screenshot before registering.'; end if;

    perform pg_advisory_xact_lock(hashtextextended(path, 0));
    select metadata into prior from public.payments where metadata ->> 'proof_screenshot_path' = path;
    if found then
      if prior ->> 'submission_fingerprint' = fingerprint then return prior -> 'submission_receipt'; end if;
      raise exception 'This screenshot was already submitted for an entry.';
    end if;
  end if;

  saved := public.create_af2k27_registration_rows(p_created_by, jsonb_set(p_payload, '{department_name}', to_jsonb(dept)));
  if online then
    if (p_payload ->> 'quoted_amount')::numeric is distinct from (saved ->> 'amount')::numeric then
      raise exception 'The fee changed. Check your payment with the organizers before submitting.';
    end if;
    update public.payments set provider_payment_id = utr,
      metadata = coalesce(metadata, '{}'::jsonb) || jsonb_build_object(
        'proof_bucket', 'manual-payment-proofs', 'proof_screenshot_path', path,
        'utr_submitted_at', now(), 'submission_fingerprint', fingerprint, 'submission_receipt', saved)
    where registration_id = (saved ->> 'registration_id')::uuid and status = 'PENDING';
    if not found then raise exception 'Could not attach proof to the pending payment.'; end if;
  end if;
  return saved;
end;
$$;
revoke all on function public.submit_af2k27_registration(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.submit_af2k27_registration(uuid,jsonb) to service_role;
commit;
