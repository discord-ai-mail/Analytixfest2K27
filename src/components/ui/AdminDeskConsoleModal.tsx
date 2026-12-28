import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SYMPOSIUM_CONFIG } from '../../data/af2k27Data';

interface AdminDeskConsoleModalProps {
  open: boolean;
  onClose: () => void;
}

type SourceTab = 'ALL' | 'ONLINE' | 'ONSPOT' | 'PENDING' | 'FOOD';

interface UnifiedRow {
  source: 'ONLINE' | 'ONSPOT';
  id: string;
  paymentId?: string;
  passCode: string;
  name: string;
  email: string;
  college: string;
  department: string;
  events: string;
  type: 'SOLO' | 'TEAM';
  members: string;
  foodPreference: string;
  foodTokenIssued: boolean;
  amount: number;
  paymentStatus: 'PAID' | 'PENDING' | string;
  createdAt: string;
}

export const AdminDeskConsoleModal: React.FC<AdminDeskConsoleModalProps> = ({
  open,
  onClose,
}) => {
  const [rows, setRows] = useState<UnifiedRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<SourceTab>('ALL');
  const [search, setSearch] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  // Live On-Spot Form state (no Pass ID needed)
  const [leaderName, setLeaderName] = useState('');
  const [email, setEmail] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [eventId, setEventId] = useState(
    SYMPOSIUM_CONFIG.events[0]?.id ?? 'vecnas-paradox'
  );
  const [participationType, setParticipationType] = useState<'SOLO' | 'TEAM'>('SOLO');
  const [teamMembers, setTeamMembers] = useState('');
  const [foodPreference, setFoodPreference] = useState<'VEG' | 'NON-VEG' | 'NONE'>('VEG');
  const [amount, setAmount] = useState('250');
  const [paymentStatus, setPaymentStatus] = useState<'PAID' | 'PENDING'>('PAID');
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setStatusMsg(null);

    const [onlineRes, onspotRes] = await Promise.all([
      supabase
        .from('registrations')
        .select(`
          id,
          registration_code,
          college_name,
          department_name,
          created_at,
          event_entries ( event_id ),
          registration_participants ( full_name, email ),
          payments ( id, status, amount )
        `)
        .order('created_at', { ascending: false }),
      supabase
        .from('onspot_registrations')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    if (onlineRes.error) {
      setStatusMsg(`Online load error: ${onlineRes.error.message}`);
    }
    if (onspotRes.error) {
      setStatusMsg((prev) =>
        prev
          ? `${prev} | On-spot load error: ${onspotRes.error.message}`
          : `On-spot load error: ${onspotRes.error.message}`
      );
    }

    const onlineRows: UnifiedRow[] = (onlineRes.data ?? []).map((r: any) => {
      const participants: { full_name: string; email?: string | null }[] =
        r.registration_participants ?? [];
      const people: string[] = participants.map((p) => p.full_name);
      const leaderEmail: string = participants[0]?.email ?? '—';
      const eventNames: string = (r.event_entries ?? [])
        .map((ee: { event_id: string }) => {
          const meta = SYMPOSIUM_CONFIG.events.find((e) => e.id === ee.event_id);
          return meta?.title ?? ee.event_id;
        })
        .join(', ');
      const pay = r.payments?.[0];

      return {
        source: 'ONLINE',
        id: r.id,
        paymentId: pay?.id,
        passCode: r.registration_code ?? '—',
        name: people[0] ?? '—',
        email: leaderEmail || '—',
        college: r.college_name ?? '—',
        department: r.department_name ?? '—',
        events: eventNames || '—',
        type: people.length > 1 ? 'TEAM' : 'SOLO',
        members: people.join(', ') || '—',
        foodPreference: '—',
        foodTokenIssued: false,
        amount: Number(pay?.amount ?? 0),
        paymentStatus: pay?.status ?? 'PENDING',
        createdAt: r.created_at ?? '',
      };
    });

    const onspotRows: UnifiedRow[] = (onspotRes.data ?? []).map((o: any) => {
      const meta = SYMPOSIUM_CONFIG.events.find((e) => e.id === o.event_id);
      return {
        source: 'ONSPOT',
        id: o.id,
        passCode: o.source_ref?.startsWith('sheet-') ? 'GFORM' : 'ON-SPOT',
        name: o.leader_name,
        email: o.email ?? '—',
        college: o.college_name,
        department: o.department_name,
        events: meta?.title ?? o.event_id,
        type: o.participation_type === 'TEAM' ? 'TEAM' : 'SOLO',
        members: o.team_members || o.leader_name,
        foodPreference: o.food_preference ?? 'NONE',
        foodTokenIssued: Boolean(o.food_token_issued),
        amount: Number(o.amount ?? 0),
        paymentStatus: o.payment_status ?? 'PAID',
        createdAt: o.created_at ?? '',
      };
    });

    setRows([...onspotRows, ...onlineRows]);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (open) void fetchAll();
  }, [open, fetchAll]);

  const handleAddOnSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaderName.trim() || !collegeName.trim() || !departmentName.trim()) {
      setStatusMsg('Name, College, and Department are required for on-spot entry.');
      return;
    }

    setSubmitting(true);
    setStatusMsg(null);
    const { data: userData } = await supabase.auth.getUser();

    const { error } = await supabase.from('onspot_registrations').insert({
      leader_name: leaderName.trim(),
      email: email.trim().toLowerCase() || null,
      college_name: collegeName.trim(),
      department_name: departmentName.trim(),
      event_id: eventId,
      participation_type: participationType,
      team_members: participationType === 'TEAM' ? teamMembers.trim() : leaderName.trim(),
      food_preference: foodPreference,
      amount: Number(amount) || 0,
      payment_status: paymentStatus,
      created_by: userData.user?.id ?? null,
    });

    if (error) {
      setStatusMsg(`On-spot save failed: ${error.message}`);
    } else {
      setStatusMsg(`Added live on-spot entry for ${leaderName.trim()}.`);
      setLeaderName('');
      setEmail('');
      setTeamMembers('');
      await fetchAll();
    }
    setSubmitting(false);
  };

  const togglePaymentStatus = async (row: UnifiedRow) => {
    setSavingId(row.id);
    setStatusMsg(null);
    const nextStatus = row.paymentStatus === 'PAID' ? 'PENDING' : 'PAID';

    if (row.source === 'ONSPOT') {
      const { error } = await supabase
        .from('onspot_registrations')
        .update({ payment_status: nextStatus })
        .eq('id', row.id);
      if (error) setStatusMsg(`Update failed: ${error.message}`);
      else {
        setRows((prev) =>
          prev.map((r) => (r.id === row.id ? { ...r, paymentStatus: nextStatus } : r))
        );
        setStatusMsg(`Updated ${row.name} payment to ${nextStatus}.`);
      }
    } else if (row.paymentId) {
      const { error } = await supabase
        .from('payments')
        .update({ status: nextStatus })
        .eq('id', row.paymentId);
      if (error) setStatusMsg(`Update failed: ${error.message}`);
      else {
        setRows((prev) =>
          prev.map((r) => (r.id === row.id ? { ...r, paymentStatus: nextStatus } : r))
        );
        setStatusMsg(`Updated ${row.passCode} payment to ${nextStatus}.`);
      }
    } else {
      setStatusMsg(`No payment row found for ${row.passCode}.`);
    }
    setSavingId(null);
  };

  const toggleFoodToken = async (row: UnifiedRow) => {
    if (row.source !== 'ONSPOT') return;
    setSavingId(row.id);
    const nextVal = !row.foodTokenIssued;
    const { error } = await supabase
      .from('onspot_registrations')
      .update({ food_token_issued: nextVal })
      .eq('id', row.id);
    if (error) setStatusMsg(`Food token update failed: ${error.message}`);
    else {
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, foodTokenIssued: nextVal } : r))
      );
    }
    setSavingId(null);
  };

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (tab === 'ONLINE' && r.source !== 'ONLINE') return false;
      if (tab === 'ONSPOT' && r.source !== 'ONSPOT') return false;
      if (tab === 'PENDING' && r.paymentStatus !== 'PENDING') return false;
      if (tab === 'FOOD' && (r.foodPreference === 'NONE' || r.foodPreference === '—'))
        return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.college.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.events.toLowerCase().includes(q) ||
        r.passCode.toLowerCase().includes(q) ||
        r.members.toLowerCase().includes(q)
      );
    });
  }, [rows, tab, search]);

  const exportCsv = () => {
    const headers = [
      'Source',
      'Pass ID',
      'Name',
      'Email',
      'College',
      'Department',
      'Event(s)',
      'Type',
      'Team Members',
      'Food Preference',
      'Food Token Issued',
      'Amount',
      'Payment Status',
    ];
    const escape = (val: unknown) => {
      const s = String(val ?? '');
      return `"${s.replace(/"/g, '""')}"`;
    };
    const csvBody = [
      headers.map(escape).join(','),
      ...filteredRows.map((r) =>
        [
          r.source,
          r.passCode,
          r.name,
          r.email === '—' ? '' : r.email,
          r.college,
          r.department,
          r.events,
          r.type,
          r.members,
          r.foodPreference,
          r.source === 'ONSPOT' ? (r.foodTokenIssued ? 'YES' : 'NO') : '—',
          r.amount,
          r.paymentStatus,
        ]
          .map(escape)
          .join(',')
      ),
    ].join('\n');

    // UTF-8 BOM so Excel / Google Sheets parse cleanly
    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AF2K27_${tab}_Registrations_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!open) return null;

  return (
    <div className="print-hide fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-7xl max-h-[92vh] flex flex-col bg-[#0A101A] border border-[#00F0FF]/50 rounded-xl shadow-2xl overflow-hidden font-mono text-xs text-[#EEF2F7]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#101927] border-b border-white/10">
          <div>
            <div className="text-[10px] tracking-[0.22em] text-[#00F0FF] uppercase font-bold">
              ADMIN OPS & LIVE ON-SPOT DESK
            </div>
            <h2 className="font-display text-lg font-black text-white">
              Online · On-Spot · Food Tokens · Sheet Export
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-[#050508] font-bold rounded transition-colors"
            >
              DOWNLOAD EXCEL / SHEETS (.CSV)
            </button>
            <button
              type="button"
              onClick={() => void fetchAll()}
              className="px-3 py-2 border border-white/20 hover:border-[#00F0FF] text-white rounded font-bold transition-colors"
            >
              REFRESH
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 border border-[#E71D36]/60 text-[#E71D36] hover:bg-[#E71D36] hover:text-white rounded font-bold transition-colors"
            >
              CLOSE
            </button>
          </div>
        </div>

        {/* Live On-Spot Entry Form */}
        <form
          onSubmit={handleAddOnSpot}
          className="px-5 py-3 bg-[#0D1522] border-b border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
        >
          <input
            type="text"
            value={leaderName}
            onChange={(e) => setLeaderName(e.target.value)}
            placeholder="Full Name *"
            className="bg-[#0A101A] border border-white/20 px-2.5 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional)"
            className="bg-[#0A101A] border border-white/20 px-2.5 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
          />
          <input
            type="text"
            value={collegeName}
            onChange={(e) => setCollegeName(e.target.value)}
            placeholder="College Name *"
            className="bg-[#0A101A] border border-white/20 px-2.5 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
          />
          <input
            type="text"
            value={departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
            placeholder="Department *"
            className="bg-[#0A101A] border border-white/20 px-2.5 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
          />
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="bg-[#0A101A] border border-white/20 px-2.5 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
          >
            {SYMPOSIUM_CONFIG.events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={participationType}
              onChange={(e) => setParticipationType(e.target.value as 'SOLO' | 'TEAM')}
              className="bg-[#0A101A] border border-white/20 px-2 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none w-1/2"
            >
              <option value="SOLO">SOLO</option>
              <option value="TEAM">TEAM</option>
            </select>
            <select
              value={foodPreference}
              onChange={(e) =>
                setFoodPreference(e.target.value as 'VEG' | 'NON-VEG' | 'NONE')
              }
              className="bg-[#0A101A] border border-white/20 px-2 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none w-1/2"
            >
              <option value="VEG">VEG</option>
              <option value="NON-VEG">NON-VEG</option>
              <option value="NONE">NO FOOD</option>
            </select>
          </div>
          <input
            type="text"
            value={teamMembers}
            onChange={(e) => setTeamMembers(e.target.value)}
            placeholder={
              participationType === 'TEAM'
                ? 'Team members (comma separated)'
                : 'Solo (auto-uses name)'
            }
            disabled={participationType === 'SOLO'}
            className="bg-[#0A101A] border border-white/20 px-2.5 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none disabled:opacity-40"
          />
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Fee ₹"
            className="bg-[#0A101A] border border-white/20 px-2.5 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
          />
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value as 'PAID' | 'PENDING')}
            className="bg-[#0A101A] border border-white/20 px-2.5 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
          >
            <option value="PAID">PAID</option>
            <option value="PENDING">PENDING</option>
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#00F0FF] hover:bg-[#5cf5ff] text-[#050508] font-bold rounded py-1.5 px-3 disabled:opacity-50"
          >
            {submitting ? 'SAVING...' : '+ ADD ON-SPOT'}
          </button>
        </form>

        {/* Tabs + Search */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 bg-[#101927] border-b border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'ONLINE', 'ONSPOT', 'PENDING', 'FOOD'] as SourceTab[]).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`px-3 py-1 rounded text-[11px] font-bold border transition-colors ${
                    tab === t
                      ? 'bg-[#00F0FF] text-[#050508] border-[#00F0FF]'
                      : 'border-white/15 text-[#9AA5B4] hover:text-white'
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, college, dept, event..."
            className="bg-[#0A101A] border border-white/20 px-3 py-1.5 rounded text-xs text-white focus:border-[#00F0FF] outline-none w-72"
          />
        </div>

        {statusMsg && (
          <div className="px-5 py-2 bg-[#101927] border-b border-white/10 text-[#00F0FF] text-[11px]">
            {statusMsg}
          </div>
        )}

        {/* Table */}
        <div className="flex-1 overflow-auto p-4">
          {loading ? (
            <div className="text-center py-12 text-[#9AA5B4]">
              Loading online & on-spot records...
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="text-center py-12 text-[#9AA5B4]">
              No matching records found.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[1040px]">
              <thead>
                <tr className="border-b border-white/15 text-[10px] uppercase text-[#9AA5B4]">
                  <th className="py-2 pr-3">Source</th>
                  <th className="py-2 pr-3">Name & Members</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">College / Dept</th>
                  <th className="py-2 pr-3">Event(s)</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Food</th>
                  <th className="py-2 pr-3">Fee</th>
                  <th className="py-2 text-right">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredRows.map((r) => (
                  <tr key={`${r.source}-${r.id}`} className="hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          r.passCode === 'GFORM'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : r.source === 'ONSPOT'
                            ? 'bg-purple-500/20 text-purple-300'
                            : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {r.source === 'ONSPOT' ? r.passCode : r.passCode}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-white">{r.name}</div>
                      {r.type === 'TEAM' && (
                        <div className="text-[10px] text-[#9AA5B4]">{r.members}</div>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-[#9AA5B4] whitespace-nowrap">
                      {r.email}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="text-white">{r.college}</div>
                      <div className="text-[10px] text-[#9AA5B4]">{r.department}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-[#CBD5E1]">{r.events}</td>
                    <td className="py-2.5 pr-3 text-[10px] text-[#9AA5B4]">{r.type}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      {r.source === 'ONSPOT' ? (
                        <button
                          type="button"
                          disabled={savingId === r.id}
                          onClick={() => void toggleFoodToken(r)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            r.foodTokenIssued
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : 'bg-white/5 border-white/15 text-[#CBD5E1]'
                          }`}
                        >
                          {r.foodPreference} {r.foodTokenIssued ? '✓' : ''}
                        </button>
                      ) : (
                        <span className="text-[#64748b]">—</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">₹{r.amount}</td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={savingId === r.id}
                        onClick={() => void togglePaymentStatus(r)}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors disabled:opacity-50 ${
                          r.paymentStatus === 'PAID'
                            ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                        }`}
                      >
                        {r.paymentStatus} ⇄
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
