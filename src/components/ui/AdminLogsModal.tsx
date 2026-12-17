import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Radio, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AdminLogsModalProps {
  open: boolean;
  onClose: () => void;
}

interface AccountLogRow {
  id: string;
  email: string | null;
  full_name: string | null;
  college_name: string | null;
  department_name: string | null;
  academic_year: string | null;
  created_at: string;
}

interface RegistrationLogRow {
  id: string;
  registration_code: string;
  created_by: string;
  college_name: string;
  department_name: string;
  registration_type: string;
  status: string;
  created_at: string;
  participants: Array<{
    id: string;
    profile_id: string | null;
    full_name: string;
    email: string | null;
    phone: string | null;
    academic_year: string | null;
    food_preference?: 'VEG' | 'NON_VEG' | null;
  }>;
  events: string[];
  payment: {
    id: string;
    method: string;
    status: string;
    amount: number;
    currency: string;
    provider_payment_id: string | null;
    paid_at: string | null;
    proofPath: string | null;
    proofBucket: string;
    submittedAt: string | null;
  } | null;
}

async function allPages<T>(page: (start: number, end: number) =>
  PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const rows: T[] = [];
  for (let start = 0; ; start += 100) {
    const { data, error } = await page(start, start + 99);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < 100) return rows;
  }
}

type LogTab = 'ALL' | 'ACCOUNTS' | 'PAID' | 'REGISTERED' | 'ONSPOT' | 'PENDING';

export const AdminLogsModal: React.FC<AdminLogsModalProps> = ({ open, onClose }) => {
  const [activeTab, setActiveTab] = useState<LogTab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [reviews, setReviews] = useState<Array<{
    id: number; target_id: string; actor_id: string | null; created_at: string;
    details: { from: string; to: string };
  }>>([]);
  const [accounts, setAccounts] = useState<AccountLogRow[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationLogRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const [busyPayment, setBusyPayment] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ id: string; url: string } | null>(null);
  useEffect(() => { if (!open) setPreview(null); }, [open]);
 const allParticipants = registrations.flatMap((r) => r.participants);
const vegCount = allParticipants.filter((p) => p.food_preference !== 'NON_VEG').length;
const nonVegCount = allParticipants.filter((p) => p.food_preference === 'NON_VEG').length;
  const fetchLiveLogs = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [profilesRes, regsRes, reviewRows] = await Promise.all([
        allPages((start, end) => supabase
          .from('profiles')
          .select('id,email,full_name,college_name,department_name,academic_year,created_at')
          .order('created_at', { ascending: false })
          .order('id').range(start, end)),
        allPages((start, end) => supabase
          .from('registrations')
          .select(`
            id,
            registration_code,
            created_by,
            college_name,
            department_name,
            registration_type,
            status,
            created_at,
            registration_participants(
              id,
              profile_id,
              full_name,
              email,
              phone,
              academic_year,
              food_preference
            ),
            event_entries(
              event_id,
              events(title),
              event_entry_members(participant_id)
            ),
            payments(
              id,
              method,
              status,
              amount,
              currency,
              provider_payment_id,
              paid_at,
              metadata
            )
          `)
          .order('created_at', { ascending: false })
          .order('id').range(start, end)),
        allPages((start, end) => supabase.from('admin_audit_logs')
          .select('id,target_id,actor_id,created_at,details').eq('action','PAYMENT_REVIEW')
          .order('id', { ascending: false }).range(start, end)),
      ]);

      setReviews(reviewRows);
      setAccounts(profilesRes as AccountLogRow[]);
      const formattedRegs: RegistrationLogRow[] = regsRes.map((r: any) => {
        const payRow = Array.isArray(r.payments) ? r.payments[0] : r.payments;
        const eventTitles: string[] = (r.event_entries ?? []).map((ee: any) => {
          const evObj = Array.isArray(ee.events) ? ee.events[0] : ee.events;
          const names = (ee.event_entry_members ?? []).map((member: { participant_id: string }) =>
            r.registration_participants.find((person: { id: string }) => person.id === member.participant_id)?.full_name
          ).filter(Boolean);
          return [evObj?.title ?? ee.event_id, names.join(', ')].filter(Boolean).join(' / ');
        });

        return {
          id: r.id,
          registration_code: r.registration_code,
          created_by: r.created_by,
          college_name: r.college_name,
          department_name: r.department_name,
          registration_type: r.registration_type,
          status: r.status,
          created_at: r.created_at,
          participants: r.registration_participants ?? [],
          events: eventTitles,
          payment: payRow
            ? {
                id: payRow.id,
                method: payRow.method,
                status: payRow.status,
                amount: Number(payRow.amount ?? 0),
                currency: payRow.currency ?? 'INR',
                provider_payment_id: payRow.provider_payment_id ?? null,
                paid_at: payRow.paid_at ?? null,
                proofPath: payRow.metadata?.proof_screenshot_path ?? null,
                proofBucket: payRow.metadata?.proof_bucket ?? 'manual-payment-proofs',
                submittedAt: payRow.metadata?.utr_submitted_at ?? null,
              }
            : null,
        };
      });

      setRegistrations(formattedRegs);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load live logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void fetchLiveLogs();

    const channel = supabase
      .channel('af2k27-admin-live-logs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        void fetchLiveLogs();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'registrations' }, () => {
        void fetchLiveLogs();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, () => {
        void fetchLiveLogs();
      })
      .subscribe();
    

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [open, fetchLiveLogs]);

 const review = async (payment: NonNullable<RegistrationLogRow['payment']>) => {
  const markingPaid = payment.status !== 'PAID';
  const next = markingPaid
    ? 'PAID'
    : payment.method === 'ONLINE'
    ? 'PENDING'
    : 'PENDING_ONSPOT';

  const cleanUtr = String(payment.provider_payment_id ?? '').trim();
  if (
    markingPaid &&
    payment.method === 'ONLINE' &&
    (!/^[0-9]{12}$/.test(cleanUtr) || /^([0-9])\1{11}$/.test(cleanUtr))
  ) {
    setErrorMsg('Cannot mark PAID: participant has not submitted a valid 12-digit UTR.');
    return;
  }

  setBusyPayment(payment.id);
  setErrorMsg(null);
  try {
    const updatePayload = markingPaid
      ? {
          status: 'PAID',
          provider: payment.method === 'ONLINE' ? 'UPI_SBI' : null,
          provider_payment_id: payment.method === 'ONLINE' ? cleanUtr : payment.provider_payment_id,
          provider_signature_verified: payment.method === 'ONLINE',
          paid_at: new Date().toISOString(),
        }
      : {
          status: next,
          provider_signature_verified: false,
          paid_at: null,
        };

    const { error, data } = await supabase
      .from('payments')
      .update(updatePayload)
      .eq('id', payment.id)
      .eq('status', payment.status)
      .select('id')
      .maybeSingle();

    if (error || !data) {
      throw new Error(error?.message ?? 'Payment changed. Refresh and review again.');
    }
    await fetchLiveLogs();
  } catch (err) {
    setErrorMsg(err instanceof Error ? err.message : 'Could not update payment.');
  } finally {
    setBusyPayment(null);
  }
};

const openProof = async (payment: NonNullable<RegistrationLogRow['payment']>) => {
  if (!payment.proofPath) return;
  setErrorMsg(null);

  const cleanPath = payment.proofPath
    .trim()
    .replace(/^\/+/, '')
    .replace(/^(manual-payment-proofs|payment-proofs)\//, '');

  const primaryBucket =
    payment.proofBucket && payment.proofBucket !== 'payment-proofs'
      ? payment.proofBucket
      : 'manual-payment-proofs';

  let res = await supabase.storage
    .from(primaryBucket)
    .createSignedUrl(cleanPath, 60 * 10);

  if (res.error && primaryBucket !== 'payment-proofs') {
    res = await supabase.storage
      .from('payment-proofs')
      .createSignedUrl(cleanPath, 60 * 10);
  }

  if (res.error || !res.data?.signedUrl) {
    setErrorMsg(res.error?.message ?? 'Could not load payment screenshot.');
    return;
  }

  setPreview({ id: payment.id, url: res.data.signedUrl });
};
  if (!open) return null;

  const accountById = new Map<string, AccountLogRow>(accounts.map((a) => [a.id, a]));
  const query = searchQuery.trim().toLowerCase();

  const matchesQuery = (parts: Array<string | null | undefined>) => {
    if (!query) return true;
    return parts.some((val) => (val ?? '').toLowerCase().includes(query));
  };

  const filteredAccounts = accounts.filter((acc) =>
    matchesQuery([acc.id, acc.email, acc.full_name, acc.college_name, acc.department_name])
  );

  const paidRegistrations = registrations.filter((r) => r.payment?.status === 'PAID');
  const onspotRegistrations = registrations.filter(
    (r) => r.payment?.method === 'ON_SPOT' || r.payment?.status === 'PENDING_ONSPOT'
  );

  const normalizedQuery = searchQuery
  .trim()
  .toLowerCase()
  .replace(/[_-]+/g, ' ')
  .replace(/\s+/g, ' ');

const visibleRegistrations = (
  activeTab === 'PENDING'
    ? registrations.filter((r) => r.payment?.status === 'PENDING')
    : activeTab === 'PAID'
    ? paidRegistrations
    : activeTab === 'ONSPOT'
    ? onspotRegistrations
    : registrations
).filter((reg) => {
  if (!normalizedQuery) return true;

  const creator = accountById.get(reg.created_by);
  const participantFields = reg.participants.flatMap((p) => {
    const food = (p.food_preference ?? 'VEG').toUpperCase();
    const foodAliases =
      food === 'NON_VEG'
        ? ['non veg', 'non-veg', 'non_veg', 'non vegetarian', '🍗']
        : ['veg', 'vegetarian', '🥬'];

    return [
      p.id,
      p.profile_id,
      p.full_name,
      p.email,
      p.phone,
      p.academic_year,
      food,
      ...foodAliases,
    ];
  });

  // Also allow matching "technical" vs "non technical" / "non-technical" accurately
  const eventsText = reg.events.join(' ');
  const eventHaystack = eventsText
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');

  const isNonTechQuery =
    normalizedQuery === 'non technical' ||
    normalizedQuery === 'non tech' ||
    normalizedQuery === 'nontechnical';
  const isTechOnlyQuery = normalizedQuery === 'technical' || normalizedQuery === 'tech';

  if (isNonTechQuery) {
    return (
      eventHaystack.includes('non technical') ||
      eventHaystack.includes('non tech') ||
      participantFields.some((v) => (v ?? '').toLowerCase().includes(normalizedQuery))
    );
  }

  if (isTechOnlyQuery) {
    // Strip "non technical" occurrences so typing "technical" matches technical events cleanly
    const strippedNonTech = eventHaystack
      .replace(/\bnon\s+technical\b/g, '')
      .replace(/\bnon\s+tech\b/g, '');
    return (
      strippedNonTech.includes('technical') ||
      strippedNonTech.includes('tech') ||
      participantFields.some((v) => (v ?? '').toLowerCase().includes(normalizedQuery))
    );
  }

  const haystack = [
    reg.id,
    reg.registration_code,
    reg.created_by,
    creator?.email,
    creator?.full_name,
    reg.college_name,
    reg.department_name,
    reg.status,
    reg.registration_type,
    eventsText,
    reg.payment?.id,
    reg.payment?.status,
    reg.payment?.method,
    reg.payment?.provider_payment_id,
    ...participantFields,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');

  return haystack.includes(normalizedQuery);
});


  return (
    <div className="fixed inset-0 z-[90] bg-[#050508]/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8 font-mono text-xs">
      <div className="w-full max-w-6xl max-h-[88vh] flex flex-col bg-[#070910] border-2 border-[#E71D36] shadow-neon overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-white/15 bg-[#050508]">
          <div>
            <div className="flex items-center gap-2 text-[#E71D36] text-[11px] tracking-[0.25em] font-bold">
              <Radio className="w-3.5 h-3.5 animate-ping" />
              <span>HAWKINS COMMAND · LIVE OPERATIVE TELEMETRY</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-[#EBE6DC] mt-1">
              AF2K27 ADMIN LIVE LOGS
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#8A8D93] hidden sm:inline">
              {lastUpdated ? `SYNCED: ${lastUpdated}` : 'LIVE STREAM'}
            </span>
            <button
              type="button"
              onClick={() => void fetchLiveLogs()}
              disabled={loading}
              className="px-3 py-2 border border-[#00F0FF]/60 text-[#00F0FF] hover:bg-[#00F0FF] hover:text-black flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>REFRESH</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Logs"
              className="p-2 border border-white/20 text-[#EBE6DC] hover:border-[#E71D36] hover:text-[#E71D36] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-6 py-3 bg-black/50 border-b border-white/10">
          <div className="p-2.5 border border-white/10 bg-[#12161F]">
            <div className="text-[10px] text-[#8A8D93]">ACCOUNTS CREATED</div>
            <div className="text-lg font-bold text-[#EBE6DC]">{accounts.length}</div>
          </div>
          <div className="p-2.5 border border-white/10 bg-[#12161F]">
            <div className="text-[10px] text-[#8A8D93]">REGISTERED (TOTAL)</div>
            <div className="text-lg font-bold text-[#00F0FF]">{registrations.length}</div>
          </div>
          <div className="p-2.5 border border-white/10 bg-[#12161F]">
            <div className="text-[10px] text-[#8A8D93]">PAID</div>
            <div className="text-lg font-bold text-emerald-400">{paidRegistrations.length}</div>
          </div>
          <div className="p-2.5 border border-white/10 bg-[#12161F]">
            <div className="text-[10px] text-[#8A8D93]">PLAN ON-SPOT</div>
            <div className="text-lg font-bold text-amber-300">{onspotRegistrations.length}</div>
          </div>
        </div>

        {/* Filter Tabs & UUID / Lookup Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b border-white/10 bg-[#050508]/70">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'ALL', label: 'ALL LIVE LOGS' },
                { id: 'ACCOUNTS', label: `ACCOUNTS CREATED (${accounts.length})` },
                { id: 'REGISTERED', label: `REGISTERED (${registrations.length})` },
                { id: 'PENDING', label: 'PENDING REVIEW' },
                { id: 'PAID', label: `PAID (${paidRegistrations.length})` },
                { id: 'ONSPOT', label: `ON-SPOT PLAN (${onspotRegistrations.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 border text-[11px] tracking-wider transition-all ${
                  activeTab === tab.id
                    ? 'border-[#E71D36] bg-[#E71D36] text-white font-bold'
                    : 'border-white/15 bg-[#12161F] text-[#8A8D93] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-1 min-w-[240px] max-w-md">
            <input
  type="text"
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
  placeholder="Filter by Pass ID, college, technical, non technical, veg/non-veg, or UUID..."
  className="w-full px-3 py-1.5 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#00F0FF] outline-none text-[11px]"
/>

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-2.5 py-1.5 border border-white/20 text-[#8A8D93] hover:text-white text-[10px]"
              >
                CLEAR
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorMsg && (
            <div className="p-3 border border-[#E71D36] bg-[#E71D36]/15 text-[#ff9aa6]">
              {errorMsg}
            </div>
          )}

          {(activeTab === 'ALL' || activeTab === 'ACCOUNTS') && (
            <section className="space-y-2">
              <div className="text-[#00F0FF] font-bold tracking-widest">
                01. ACCOUNTS CREATED ({filteredAccounts.length})
              </div>
              <div className="overflow-x-auto border border-white/10 bg-black/40">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-white/15 text-[#8A8D93] bg-[#12161F]">
                      <th className="p-2.5">USER UUID</th>
                      <th className="p-2.5">EMAIL</th>
                      <th className="p-2.5">NAME</th>
                      <th className="p-2.5">COLLEGE / DEPT</th>
                      <th className="p-2.5">CREATED AT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAccounts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-[#8A8D93]">
                          No matching account profiles found.
                        </td>
                      </tr>
                    ) : (
                      filteredAccounts.map((acc) => (
                        <tr key={acc.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="p-2.5 text-[#8A8D93] font-mono text-[10px]">{acc.id}</td>
                          <td className="p-2.5 text-[#00F0FF]">{acc.email ?? '—'}</td>
                          <td className="p-2.5 text-[#EBE6DC]">{acc.full_name ?? 'Participant Account'}</td>
                          <td className="p-2.5 text-[#8A8D93]">
                            {[acc.college_name, acc.department_name].filter(Boolean).join(' · ') || '—'}
                          </td>
                          <td className="p-2.5 text-[#8A8D93]">
                            {new Date(acc.created_at).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab !== 'ACCOUNTS' && (
            <section className="space-y-2">
              <div className="text-[#E71D36] font-bold tracking-widest">
                02. REGISTRATIONS, PAID & ON-SPOT QUEUE ({visibleRegistrations.length})
              </div>
              <div className="overflow-x-auto border border-white/10 bg-black/40">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-white/15 text-[#8A8D93] bg-[#12161F]">
                      <th className="p-2.5">PASS & UUID MAPPING</th>
                      <th className="p-2.5">PARTICIPANTS</th>
                      <th className="p-2.5">COLLEGE / DEPT</th>
                      <th className="p-2.5">EVENTS</th>
                      <th className="p-2.5">PAYMENT & REF</th>
                      <th className="p-2.5">TIME</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRegistrations.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-4 text-center text-[#8A8D93]">
                          No matching registrations in this view.
                        </td>
                      </tr>
                    ) : (
                      visibleRegistrations.map((reg) => {
                        const creator = accountById.get(reg.created_by);
                        const isPaid = reg.payment?.status === 'PAID';
                        const isOnspot =
                          reg.payment?.method === 'ON_SPOT' || reg.payment?.status === 'PENDING_ONSPOT';
                          

                        return (
                          <tr key={reg.id} className="border-b border-white/5 hover:bg-white/5 align-top">
                            <td className="p-2.5 text-[10px] space-y-0.5">
                              <div className="font-bold text-[#00F0FF] text-xs">
                                {reg.registration_code}
                              </div>
                              <div className="text-[#8A8D93]">
                                <span className="text-[#EBE6DC]">REG:</span> {reg.id}
                              </div>
                              <div className="text-[#8A8D93]">
                                <span className="text-[#EBE6DC]">BY:</span>{' '}
                                {creator?.email ?? reg.created_by}
                              </div>
                            </td>
                            <td className="p-2.5 text-[#EBE6DC] space-y-1">
                              {reg.participants.length > 0 ? (
                                reg.participants.map((p) => (
                                  <div key={p.id} className="leading-snug">
                                    <div>
                                      {p.full_name}
                                      {p.email ? ` (${p.email})` : ''}
                                    </div>
                                    <div className="text-[10px] text-[#8A8D93]">
                                      {p.phone} {p.academic_year} 
                                      <span className="text-[#EBE6DC] font-bold">
    {p.food_preference === 'NON_VEG' ? '🍗 NON-VEG' : '🥬 VEG'}
  </span> / ID: {p.id}
                                      {p.profile_id ? ` · PROFILE: ${p.profile_id}` : ''}
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <span>—</span>
                              )}
                            </td>
                            <td className="p-2.5 text-[#8A8D93]">
                              {reg.college_name} · {reg.department_name}
                            </td>
                            <td className="p-2.5 text-[#EBE6DC]">
                              {reg.events.length > 0 ? reg.events.join(' | ') : '—'}
                            </td>
                            <td className="p-2.5 space-y-1">
                              <span
                                className={`inline-block px-2 py-0.5 border text-[10px] font-bold whitespace-nowrap ${
                                  isPaid
                                    ? 'border-emerald-500/60 text-emerald-400 bg-emerald-950/30'
                                    : isOnspot
                                    ? 'border-amber-400/60 text-amber-300 bg-amber-950/30'
                                    : 'border-white/20 text-[#8A8D93]'
                                }`}
                              >
                                {reg.payment?.status ?? 'PENDING'} ({reg.payment?.method ?? '—'}) · ₹
                                {reg.payment?.amount ?? 0}
                              </span>
                              <div className="text-[10px] text-[#8A8D93]">
                                REF: <span className="text-[#EBE6DC]">{reg.payment?.provider_payment_id || '—'}</span>
                              </div>
                              {reg.payment && (
                                <div className="space-y-2">
                                  {reviews.filter(entry => entry.target_id === reg.payment?.id).map(entry =>
                                    <div key={entry.id}>{entry.details.from} to {entry.details.to} / {new Date(entry.created_at).toLocaleString()} / {entry.actor_id ? (accountById.get(entry.actor_id)?.email ?? entry.actor_id) : 'Supabase dashboard or database'}</div>
                                  )}
                                  {reg.payment.submittedAt && <div>Submitted {new Date(reg.payment.submittedAt).toLocaleString()}</div>}
                                  {reg.payment.paid_at && <div>Paid {new Date(reg.payment.paid_at).toLocaleString()}</div>}
                                  {reg.payment.proofPath ? <button className="underline text-cyan-300" onClick={() => void openProof(reg.payment!)}>View screenshot</button>
                                    : reg.payment.method === 'ONLINE' && <div>No screenshot attached</div>}
                                  {preview?.id === reg.payment.id && <a href={preview.url} target="_blank" rel="noreferrer"><img src={preview.url} className="w-48" alt="Payment screenshot, open full size" /></a>}
                                  {['PAID','PENDING','PENDING_ONSPOT'].includes(reg.payment.status) &&
                                    <button disabled={busyPayment !== null} className="block border px-2 py-1 text-cyan-300"
                                      onClick={() => void review(reg.payment!)}>
                                      {isPaid ? 'Return to pending' : 'Mark paid after review'}
                                    </button>}
                                </div>
                              )}
                              {reg.payment?.id && (
                                <div className="text-[10px] text-[#8A8D93]">
                                  PAY UUID: {reg.payment.id}
                                </div>
                              )}
                            </td>
                            <td className="p-2.5 text-[#8A8D93] whitespace-nowrap">
                              {new Date(reg.created_at).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
