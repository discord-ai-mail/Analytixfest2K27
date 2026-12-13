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
  college_name: string;
  department_name: string;
  registration_type: string;
  status: string;
  created_at: string;
  participants: Array<{
    full_name: string;
    email: string | null;
    phone: string | null;
    academic_year: string | null;
  }>;
  events: string[];
  payment: {
    method: string;
    status: string;
    amount: number;
    currency: string;
    paid_at: string | null;
  } | null;
}

type LogTab = 'ALL' | 'ACCOUNTS' | 'PAID' | 'REGISTERED' | 'ONSPOT';

export const AdminLogsModal: React.FC<AdminLogsModalProps> = ({ open, onClose }) => {
  const [activeTab, setActiveTab] = useState<LogTab>('ALL');
  const [accounts, setAccounts] = useState<AccountLogRow[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationLogRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchLiveLogs = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [profilesRes, regsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id,email,full_name,college_name,department_name,academic_year,created_at')
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('registrations')
          .select(`
            id,
            registration_code,
            college_name,
            department_name,
            registration_type,
            status,
            created_at,
            registration_participants(
              full_name,
              email,
              phone,
              academic_year
            ),
            event_entries(
              event_id,
              events(title)
            ),
            payments(
              method,
              status,
              amount,
              currency,
              paid_at
            )
          `)
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

      if (profilesRes.error) throw profilesRes.error;
      if (regsRes.error) throw regsRes.error;

      setAccounts((profilesRes.data ?? []) as AccountLogRow[]);

      const formattedRegs: RegistrationLogRow[] = ((regsRes.data ?? []) as Array<any>).map((r) => {
        const payRow = Array.isArray(r.payments) ? r.payments[0] : r.payments;
        const eventTitles: string[] = (r.event_entries ?? []).map((ee: any) => {
          const evObj = Array.isArray(ee.events) ? ee.events[0] : ee.events;
          return evObj?.title ?? ee.event_id;
        });

        return {
          id: r.id,
          registration_code: r.registration_code,
          college_name: r.college_name,
          department_name: r.department_name,
          registration_type: r.registration_type,
          status: r.status,
          created_at: r.created_at,
          participants: r.registration_participants ?? [],
          events: eventTitles,
          payment: payRow
            ? {
                method: payRow.method,
                status: payRow.status,
                amount: Number(payRow.amount ?? 0),
                currency: payRow.currency ?? 'INR',
                paid_at: payRow.paid_at ?? null,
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

  if (!open) return null;

  const paidRegistrations = registrations.filter((r) => r.payment?.status === 'PAID');
  const onspotRegistrations = registrations.filter(
    (r) => r.payment?.method === 'ON_SPOT' || r.payment?.status === 'PENDING_ONSPOT'
  );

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

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 px-6 py-3 border-b border-white/10 bg-[#050508]/70">
          {(
            [
              { id: 'ALL', label: 'ALL LIVE LOGS' },
              { id: 'ACCOUNTS', label: `ACCOUNTS CREATED (${accounts.length})` },
              { id: 'REGISTERED', label: `REGISTERED (${registrations.length})` },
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
                01. ACCOUNTS CREATED ({accounts.length})
              </div>
              <div className="overflow-x-auto border border-white/10 bg-black/40">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-white/15 text-[#8A8D93] bg-[#12161F]">
                      <th className="p-2.5">EMAIL</th>
                      <th className="p-2.5">NAME</th>
                      <th className="p-2.5">COLLEGE / DEPT</th>
                      <th className="p-2.5">CREATED AT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-4 text-center text-[#8A8D93]">
                          No account profiles found yet.
                        </td>
                      </tr>
                    ) : (
                      accounts.map((acc) => (
                        <tr key={acc.id} className="border-b border-white/5 hover:bg-white/5">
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
                02. REGISTRATIONS, PAID & ON-SPOT QUEUE
              </div>
              <div className="overflow-x-auto border border-white/10 bg-black/40">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-white/15 text-[#8A8D93] bg-[#12161F]">
                      <th className="p-2.5">PASS CODE</th>
                      <th className="p-2.5">PARTICIPANTS</th>
                      <th className="p-2.5">COLLEGE / DEPT</th>
                      <th className="p-2.5">EVENTS</th>
                      <th className="p-2.5">PAYMENT</th>
                      <th className="p-2.5">TIME</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeTab === 'PAID'
                      ? paidRegistrations
                      : activeTab === 'ONSPOT'
                      ? onspotRegistrations
                      : registrations
                    ).length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-4 text-center text-[#8A8D93]">
                          No matching registrations in this view.
                        </td>
                      </tr>
                    ) : (
                      (activeTab === 'PAID'
                        ? paidRegistrations
                        : activeTab === 'ONSPOT'
                        ? onspotRegistrations
                        : registrations
                      ).map((reg) => {
                        const isPaid = reg.payment?.status === 'PAID';
                        const isOnspot =
                          reg.payment?.method === 'ON_SPOT' || reg.payment?.status === 'PENDING_ONSPOT';

                        return (
                          <tr key={reg.id} className="border-b border-white/5 hover:bg-white/5 align-top">
                            <td className="p-2.5 font-bold text-[#00F0FF] whitespace-nowrap">
                              {reg.registration_code}
                            </td>
                            <td className="p-2.5 text-[#EBE6DC]">
                              {reg.participants.length > 0
                                ? reg.participants
                                    .map((p) => `${p.full_name}${p.email ? ` (${p.email})` : ''}`)
                                    .join(', ')
                                : '—'}
                            </td>
                            <td className="p-2.5 text-[#8A8D93]">
                              {reg.college_name} · {reg.department_name}
                            </td>
                            <td className="p-2.5 text-[#EBE6DC]">
                              {reg.events.length > 0 ? reg.events.join(' | ') : '—'}
                            </td>
                            <td className="p-2.5 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 border text-[10px] font-bold ${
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