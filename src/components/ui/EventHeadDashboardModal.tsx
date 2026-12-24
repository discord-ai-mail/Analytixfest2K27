import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SYMPOSIUM_CONFIG } from '../../data/af2k27Data';

interface EventHeadDashboardModalProps {
  open: boolean;
  onClose: () => void;
}

type RoundStatus =
  | 'REGISTERED'
  | 'SHORTLISTED'
  | 'FINALIST'
  | 'WINNER'
  | 'RUNNER_UP'
  | 'ELIMINATED';

interface RosterRow {
  registrationId: string;
  passCode: string;
  college: string;
  department: string;
  paymentStatus: string;
  participants: string[];
  score: number;
  roundStatus: RoundStatus;
  remarks: string;
}

const POLL_INTERVAL_MS = 500;

export const EventHeadDashboardModal: React.FC<EventHeadDashboardModalProps> = ({
  open,
  onClose,
}) => {
  const [selectedEventId, setSelectedEventId] = useState<string>(
    SYMPOSIUM_CONFIG.events[0]?.id ?? 'vecnas-paradox'
  );
  const [rows, setRows] = useState<RosterRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [allowedEventIds, setAllowedEventIds] = useState<string[] | null>(null);
  const [scopeLoaded, setScopeLoaded] = useState(false);

  const inFlightRef = useRef(false);
  const hasLoadedOnceRef = useRef(false);
  const dirtyIdsRef = useRef<Set<string>>(new Set());
  const savedSnapshotRef = useRef<
    Map<string, Pick<RosterRow, 'score' | 'roundStatus' | 'remarks'>>
  >(new Map());

  useEffect(() => {
    if (!open) return;
    let active = true;
    setScopeLoaded(false);

    const loadScope = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        if (active) setScopeLoaded(true);
        return;
      }

      const { data: roleRow } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userData.user.id)
        .maybeSingle();

      if (roleRow?.role === 'ADMIN') {
        if (active) {
          setAllowedEventIds(null); // ADMIN sees all 9 events
          setScopeLoaded(true);
        }
        return;
      }

      const { data: headRows } = await supabase
        .from('event_heads')
        .select('event_id')
        .eq('user_id', userData.user.id);

      const ids = (headRows ?? []).map((r) => r.event_id);
      if (active) {
        setAllowedEventIds(ids);
        if (ids.length > 0 && !ids.includes(selectedEventId)) {
          setSelectedEventId(ids[0]);
        }
        setScopeLoaded(true);
      }
    };

    void loadScope();
    return () => {
      active = false;
    };
  }, [open, selectedEventId]);

  const visibleEvents = useMemo(() => {
    if (allowedEventIds === null) return SYMPOSIUM_CONFIG.events;
    return SYMPOSIUM_CONFIG.events.filter((ev) => allowedEventIds.includes(ev.id));
  }, [allowedEventIds]);

  const fetchRoster = useCallback(
    async (isBackgroundPoll = false) => {
      if (!scopeLoaded) return;
      if (allowedEventIds !== null && !allowedEventIds.includes(selectedEventId)) {
        setRows([]);
        return;
      }
      if (inFlightRef.current) return;

      inFlightRef.current = true;
      if (!isBackgroundPoll && !hasLoadedOnceRef.current) {
        setLoading(true);
        setStatusMsg(null);
      }

      try {
        // 1. Fetch registrations linked to this event
        const { data: entries, error: entriesError } = await supabase
          .from('event_entries')
          .select(`
            registration_id,
            registrations (
              id,
              registration_code,
              college_name,
              department_name,
              registration_participants ( full_name ),
              payments ( status )
            )
          `)
          .eq('event_id', selectedEventId);

        if (entriesError) {
          if (!isBackgroundPoll) {
            setStatusMsg(`Load error: ${entriesError.message}`);
          }
          return;
        }

        // 2. Fetch existing evaluations for this event
        const { data: evals } = await supabase
          .from('event_evaluations')
          .select('registration_id, score, round_status, remarks')
          .eq('event_id', selectedEventId);

        const evalMap = new Map(
          (evals ?? []).map((ev) => [ev.registration_id, ev])
        );

        const nextSnapshot = new Map<
          string,
          Pick<RosterRow, 'score' | 'roundStatus' | 'remarks'>
        >();

        const mapped: RosterRow[] = (entries ?? [])
          .map((entry: any) => {
            const reg = Array.isArray(entry.registrations)
              ? entry.registrations[0]
              : entry.registrations;
            if (!reg) return null;

            const saved = evalMap.get(reg.id);
            const people = (reg.registration_participants ?? []).map(
              (p: { full_name: string }) => p.full_name
            );
            const paymentStatus = reg.payments?.[0]?.status ?? 'PENDING';

            const serverEval = {
              score: Number(saved?.score ?? 0),
              roundStatus: (saved?.round_status as RoundStatus) ?? 'REGISTERED',
              remarks: saved?.remarks ?? '',
            };
            nextSnapshot.set(reg.id, serverEval);

            return {
              registrationId: reg.id,
              passCode: reg.registration_code,
              college: reg.college_name,
              department: reg.department_name,
              paymentStatus,
              participants: people,
              ...serverEval,
            };
          })
          .filter((r): r is RosterRow => Boolean(r));

        savedSnapshotRef.current = nextSnapshot;

        setRows((prevRows) => {
          if (!isBackgroundPoll || prevRows.length === 0) {
            return [...mapped].sort(
              (a, b) => b.score - a.score || a.passCode.localeCompare(b.passCode)
            );
          }

          const prevById = new Map(prevRows.map((r) => [r.registrationId, r]));
          const merged = mapped.map((serverRow) => {
            const localRow = prevById.get(serverRow.registrationId);
            if (!localRow || !dirtyIdsRef.current.has(serverRow.registrationId)) {
              return serverRow;
            }
            return {
              ...serverRow,
              score: localRow.score,
              roundStatus: localRow.roundStatus,
              remarks: localRow.remarks,
            };
          });

          merged.sort((a, b) => b.score - a.score || a.passCode.localeCompare(b.passCode));
          return merged;
        });

        hasLoadedOnceRef.current = true;
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [selectedEventId, scopeLoaded, allowedEventIds]
  );

  useEffect(() => {
    if (!open || !scopeLoaded) return;

    hasLoadedOnceRef.current = false;
    dirtyIdsRef.current.clear();

    void fetchRoster(false);
    const intervalId = window.setInterval(() => {
      void fetchRoster(true);
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [open, selectedEventId, scopeLoaded, allowedEventIds, fetchRoster]);

  const updateField = (
    registrationId: string,
    field: keyof Pick<RosterRow, 'score' | 'roundStatus' | 'remarks'>,
    value: string | number
  ) => {
    dirtyIdsRef.current.add(registrationId);
    setRows((prev) =>
      prev.map((r) =>
        r.registrationId === registrationId ? { ...r, [field]: value } : r
      )
    );
  };

  const handleSave = async (row: RosterRow) => {
    setSavingId(row.registrationId);
    setStatusMsg(null);
    const { data: userData } = await supabase.auth.getUser();

    const { error } = await supabase.from('event_evaluations').upsert(
      {
        event_id: selectedEventId,
        registration_id: row.registrationId,
        score: Number(row.score) || 0,
        round_status: row.roundStatus,
        remarks: row.remarks.trim(),
        updated_by: userData.user?.id ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'event_id,registration_id' }
    );

    if (error) {
      setStatusMsg(`Save failed for ${row.passCode}: ${error.message}`);
    } else {
      dirtyIdsRef.current.delete(row.registrationId);
      setStatusMsg(`Saved score & status for ${row.passCode}`);
      void fetchRoster(true);
    }
    setSavingId(null);
  };

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.passCode.toLowerCase().includes(q) ||
        r.college.toLowerCase().includes(q) ||
        r.participants.some((p) => p.toLowerCase().includes(q))
    );
  }, [rows, search]);

  if (!open) return null;

  return (
    <div className="print-hide fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6">
      <div className="w-full max-w-6xl max-h-[90vh] flex flex-col bg-[#0A101A] border border-[#00F0FF]/50 rounded-xl shadow-2xl overflow-hidden font-mono text-xs text-[#EEF2F7]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-[#101927] border-b border-white/10">
          <div>
            <div className="text-[10px] tracking-[0.22em] text-[#00F0FF] uppercase font-bold">
              EVENT HEAD EVALUATION PORTAL · LIVE 0.5S SYNC
            </div>
            <h2 className="font-display text-lg font-black text-white">
              AF2K27 Scoring & Progression
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              disabled={visibleEvents.length <= 1}
              className="bg-[#0A101A] border border-white/20 px-3 py-2 rounded text-xs text-white focus:border-[#00F0FF] outline-none disabled:opacity-70"
            >
              {visibleEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.category})
                </option>
              ))}
            </select>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Pass ID, college, name..."
              className="bg-[#0A101A] border border-white/20 px-3 py-2 rounded text-xs text-white focus:border-[#00F0FF] outline-none w-56"
            />

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 border border-[#E71D36]/60 text-[#E71D36] hover:bg-[#E71D36] hover:text-white rounded font-bold transition-colors"
            >
              CLOSE
            </button>
          </div>
        </div>

        {/* Status Bar */}
        {statusMsg && (
          <div className="px-5 py-2 bg-[#101927] border-b border-white/10 text-[#00F0FF] text-[11px]">
            {statusMsg}
          </div>
        )}

        {/* Table Body */}
        <div className="flex-1 overflow-auto p-4">
          {!scopeLoaded || loading ? (
            <div className="text-center py-12 text-[#9AA5B4]">
              Loading registered participants...
            </div>
          ) : allowedEventIds !== null && allowedEventIds.length === 0 ? (
            <div className="text-center py-12 text-amber-300">
              No event is assigned to your account yet. Contact the admin.
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="text-center py-12 text-[#9AA5B4]">
              No registrations found for this event.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-white/15 text-[10px] uppercase text-[#9AA5B4]">
                  <th className="py-2 pr-3">Pass ID</th>
                  <th className="py-2 pr-3">College & Team</th>
                  <th className="py-2 pr-3">Payment</th>
                  <th className="py-2 pr-3 w-24">Score</th>
                  <th className="py-2 pr-3 w-36">Round Status</th>
                  <th className="py-2 pr-3">Remarks</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredRows.map((row) => (
                  <tr key={row.registrationId} className="hover:bg-white/[0.03]">
                    <td className="py-3 pr-3 font-bold text-[#00F0FF] whitespace-nowrap">
                      {row.passCode}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-bold text-white">{row.college}</div>
                      <div className="text-[10px] text-[#9AA5B4]">
                        {row.participants.join(', ') || '—'}
                      </div>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          row.paymentStatus === 'PAID'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {row.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        step="0.5"
                        value={row.score}
                        onChange={(e) =>
                          updateField(row.registrationId, 'score', Number(e.target.value))
                        }
                        className="w-20 bg-[#101927] border border-white/20 px-2 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={row.roundStatus}
                        onChange={(e) =>
                          updateField(
                            row.registrationId,
                            'roundStatus',
                            e.target.value as RoundStatus
                          )
                        }
                        className="w-full bg-[#101927] border border-white/20 px-2 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
                      >
                        <option value="REGISTERED">REGISTERED</option>
                        <option value="SHORTLISTED">SHORTLISTED</option>
                        <option value="FINALIST">FINALIST</option>
                        <option value="WINNER">WINNER</option>
                        <option value="RUNNER_UP">RUNNER_UP</option>
                        <option value="ELIMINATED">ELIMINATED</option>
                      </select>
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="text"
                        value={row.remarks}
                        onChange={(e) =>
                          updateField(row.registrationId, 'remarks', e.target.value)
                        }
                        placeholder="Notes..."
                        className="w-full bg-[#101927] border border-white/20 px-2 py-1.5 rounded text-white focus:border-[#00F0FF] outline-none"
                      />
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={savingId === row.registrationId}
                        onClick={() => handleSave(row)}
                        className="px-3 py-1.5 bg-[#00F0FF] hover:bg-[#5cf5ff] text-[#050508] font-bold rounded disabled:opacity-50"
                      >
                        {savingId === row.registrationId ? 'SAVING...' : 'SAVE'}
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
