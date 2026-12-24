import React, { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SYMPOSIUM_CONFIG } from '../../data/af2k27Data';

interface ParticipantDashboardModalProps {
  open: boolean;
  onClose: () => void;
}

interface ParticipantItem {
  full_name: string;
  email: string;
  phone?: string;
}

interface EventCardData {
  eventId: string;
  title: string;
  category: string;
  timing: string;
  venue: string;
  rawStatus: string;
  roundStatus: string;
  isResultsReleased: boolean;
}

interface RegistrationCard {
  id: string;
  passCode: string;
  college: string;
  department: string;
  amount: number;
  paymentStatus: string;
  participants: ParticipantItem[];
  events: EventCardData[];
}

// Test release time: Today (Dec 24, 2026) at 15:40 IST.
// Change this ISO string (or move to VITE_RESULTS_RELEASE_AT) to re-test the locked state.
const RESULTS_RELEASE_AT_MS = Date.parse('2026-12-24T15:45:00+05:30');
const POLL_INTERVAL_MS = 500;


function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case 'WINNER':
      return 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50';
    case 'RUNNER_UP':
      return 'bg-teal-500/20 text-teal-300 border border-teal-400/50';
    case 'FINALIST':
      return 'bg-orange-500/20 text-orange-300 border border-orange-400/50';
    case 'SHORTLISTED':
      return 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/50';
    case 'ELIMINATED':
      return 'bg-red-500/20 text-red-300 border border-red-400/50';
    case 'REGISTERED':
    default:
      return 'bg-blue-500/20 text-blue-300 border border-blue-400/50';
  }
}

function resolveParticipantStatus(
  rawStatus: string | undefined,
  nowMs: number
): { displayStatus: string; badgeKey: string; isResultsReleased: boolean } {
  const base = rawStatus || 'REGISTERED';
  const isPodium = base === 'WINNER' || base === 'RUNNER_UP';
  const released = Number.isNaN(RESULTS_RELEASE_AT_MS) ? false : nowMs >= RESULTS_RELEASE_AT_MS;

  if (isPodium && !released) {
    return {
      displayStatus: 'FINALIST (RESULT HELD)',
      badgeKey: 'FINALIST',
      isResultsReleased: false,
    };
  }

  return {
    displayStatus: base,
    badgeKey: base,
    isResultsReleased: released,
  };
}

export const ParticipantDashboardModal: React.FC<ParticipantDashboardModalProps> = ({
  open,
  onClose,
}) => {
  const [cards, setCards] = useState<RegistrationCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const hasLoadedOnceRef = useRef(false);

  const loadMyDashboard = useCallback(async (isBackgroundPoll = false) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    if (!isBackgroundPoll && !hasLoadedOnceRef.current) {
      setLoading(true);
    }

    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setErrorMsg('Please sign in to view your dashboard.');
        setLoading(false);
        return;
      }

      const { data: regs, error: regError } = await supabase
        .from('registrations')
        .select(`
          id,
          registration_code,
          college_name,
          department_name,
          event_entries ( event_id ),
          registration_participants ( full_name, email, phone ),
          payments ( status, amount )
        `)
        .eq('created_by', userData.user.id)
        .order('created_at', { ascending: false });

      if (regError) {
        setErrorMsg(`Could not load registrations: ${regError.message}`);
        setLoading(false);
        return;
      }

      const regIds = (regs ?? []).map((r) => r.id);
      const evalMap = new Map<string, string>();

      if (regIds.length > 0) {
        const { data: evals } = await supabase
          .from('event_evaluations')
          .select('registration_id, event_id, round_status')
          .in('registration_id', regIds);

        for (const ev of evals ?? []) {
          evalMap.set(`${ev.registration_id}:${ev.event_id}`, ev.round_status);
        }
      }

      const nowMs = Date.now();
      const mapped: RegistrationCard[] = (regs ?? []).map((r: any) => {
        const people: ParticipantItem[] = r.registration_participants ?? [];
        const events: EventCardData[] = (r.event_entries ?? []).map((ee: any) => {
          const meta = SYMPOSIUM_CONFIG.events.find((e) => e.id === ee.event_id);
          const rawStatus = evalMap.get(`${r.id}:${ee.event_id}`) ?? 'REGISTERED';
          const resolved = resolveParticipantStatus(rawStatus, nowMs);

          return {
            eventId: ee.event_id,
            title: meta?.title ?? ee.event_id,
            category: meta?.category ?? 'EVENT',
            timing: meta?.timing ?? 'TBA',
            venue: meta?.venue ?? 'TBA',
            rawStatus: resolved.badgeKey,
            roundStatus: resolved.displayStatus,
            isResultsReleased: resolved.isResultsReleased,
          };
        });

        return {
          id: r.id,
          passCode: r.registration_code,
          college: r.college_name,
          department: r.department_name,
          amount: Number(r.payments?.[0]?.amount ?? 0),
          paymentStatus: r.payments?.[0]?.status ?? 'PENDING',
          participants: people,
          events,
        };
      });

      setErrorMsg(null);
      setCards(mapped);
      hasLoadedOnceRef.current = true;
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    void loadMyDashboard(false);
    const intervalId = window.setInterval(() => {
      void loadMyDashboard(true);
    }, POLL_INTERVAL_MS);
    const { data: evals, error: evalError } = await supabase
  .from('event_evaluations')
  .select('registration_id, event_id, round_status')
  .in('registration_id', regIds);

if (evalError) {
  console.error('[AF2K27] event_evaluations read error:', evalError);
}

    return () => {
      window.clearInterval(intervalId);
    };
  }, [open, loadMyDashboard]);

  if (!open) return null;

  return (
    <div className="print-hide fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#0A101A] border border-[#00F0FF]/50 rounded-xl shadow-2xl overflow-hidden font-mono text-xs text-[#EEF2F7]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[#101927] border-b border-white/10">
          <div>
            <div className="text-[10px] tracking-[0.22em] text-[#00F0FF] uppercase font-bold">
              PARTICIPANT PORTAL · LIVE 0.5S SYNC
            </div>
            <h2 className="font-display text-lg font-black text-white">
              My Registrations & Team Status
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 border border-[#E71D36]/60 text-[#E71D36] hover:bg-[#E71D36] hover:text-white rounded font-bold transition-colors"
          >
            CLOSE
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-4 sm:p-5 space-y-4">
          {loading ? (
            <div className="text-center py-12 text-[#9AA5B4]">
              Loading your registrations...
            </div>
          ) : errorMsg ? (
            <div className="text-center py-8 text-amber-300">{errorMsg}</div>
          ) : cards.length === 0 ? (
            <div className="text-center py-12 text-[#9AA5B4]">
              No registrations found under this account yet.
            </div>
          ) : (
            cards.map((card) => (
              <div
                key={card.id}
                className="bg-[#101927] border border-white/10 rounded-xl p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <div className="text-[10px] uppercase text-[#9AA5B4]">
                      Pass ID
                    </div>
                    <div className="text-base font-black text-[#00F0FF]">
                      {card.passCode}
                    </div>
                    <div className="text-[11px] text-[#CBD5E1]">
                      {card.college} · {card.department}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                        card.paymentStatus === 'PAID'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {card.paymentStatus}
                    </span>
                    <div className="text-[11px] text-[#9AA5B4]">
                      Fee: ₹{card.amount} ·{' '}
                      {card.participants.length > 1 ? 'TEAM' : 'INDIVIDUAL'}
                    </div>
                  </div>
                </div>

                {/* Members */}
                <div>
                  <div className="text-[10px] uppercase text-[#9AA5B4] mb-1.5">
                    Participant{card.participants.length > 1 ? 's' : ''} (
                    {card.participants.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {card.participants.map((p, idx) => (
                      <div
                        key={`${card.id}-p-${idx}`}
                        className="px-2.5 py-1 bg-[#0A101A] border border-white/10 rounded text-[11px]"
                      >
                        <span className="text-white font-bold">{p.full_name}</span>
                        {p.email ? (
                          <span className="text-[#9AA5B4]"> · {p.email}</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Events & Status */}
                <div>
                  <div className="text-[10px] uppercase text-[#9AA5B4] mb-1.5">
                    Registered Events & Progress
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {card.events.map((ev) => (
                      <div
                        key={`${card.id}-${ev.eventId}`}
                        className="p-3 bg-[#0A101A] border border-white/10 rounded-lg flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-white font-bold text-xs">
                            {ev.title}
                          </div>
                          <div className="text-[10px] text-[#9AA5B4]">
                            {ev.timing} · {ev.venue}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${getStatusBadgeStyle(
                            ev.rawStatus
                          )}`}
                        >
                          {ev.roundStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
