import React from 'react';
import { X, ShieldCheck, Clock, MapPin, Users, Trophy, Phone, ArrowUpRight, Download } from 'lucide-react';
import { SymposiumEvent, SYMPOSIUM_CONFIG } from '../../data/af2k27Data';

interface EventModalProps {
  event: SymposiumEvent | null;
  onClose: () => void;
  onSelectRegister: (eventTitle: string) => void;
}

export const EventCaseFileModal: React.FC<EventModalProps> = ({
  event,
  onClose,
  onSelectRegister,
}) => {
  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-lg">
      <div className="relative w-full max-w-2xl border-2 border-[#E71D36] bg-[#080A10] text-[#EBE6DC] p-6 sm:p-10 shadow-neon max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
          <div>
            <span className="font-mono text-xs tracking-[0.25em] text-[#E71D36] uppercase">
              {event.caseCode}{event.category}
            </span>
            <h3 className="font-display text-2xl sm:text-4xl font-black text-[#EBE6DC] mt-1">
              {event.title}
            </h3>
            <p className="font-mono text-xs text-[#00F0FF] mt-0.5">{event.codename}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 border border-white/20 hover:border-[#E71D36] text-[#8A8D93] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6 font-mono text-xs">
          <div className="p-3 bg-[#12161F] border border-white/10">
            <div className="text-[#8A8D93] flex items-center gap-1 text-[10px]">
              <Clock className="w-3 h-3 text-[#E71D36]" /> TIMING
            </div>
            <div className="text-[#EBE6DC] font-semibold mt-1">{event.timing}</div>
          </div>
          <div className="p-3 bg-[#12161F] border border-white/10">
            <div className="text-[#8A8D93] flex items-center gap-1 text-[10px]">
              <MapPin className="w-3 h-3 text-[#E71D36]" /> SECTOR VENUE
            </div>
            <div className="text-[#EBE6DC] font-semibold mt-1">{event.venue}</div>
          </div>
          <div className="p-3 bg-[#12161F] border border-white/10">
            <div className="text-[#8A8D93] flex items-center gap-1 text-[10px]">
              <Users className="w-3 h-3 text-[#E71D36]" /> SQUAD SIZE
            </div>
            <div className="text-[#EBE6DC] font-semibold mt-1">{event.teamSize}</div>
          </div>
          <div className="p-3 bg-[#12161F] border border-white/10">
            <div className="text-[#8A8D93] flex items-center gap-1 text-[10px]">
              <Trophy className="w-3 h-3 text-[#00F0FF]" /> BOUNTY POOL
            </div>
            <div className="text-[#00F0FF] font-bold mt-1">{event.prizePool}</div>
          </div>
        </div>

        <div className="space-y-4 text-sm text-[#EBE6DC]/90 leading-relaxed">
          <p>{event.fullDescription}</p>

          <div>
            <h4 className="font-mono text-xs tracking-widest text-[#E71D36] uppercase mb-2">
              DIRECTIVES & OPERATIONAL RULES:
            </h4>
            <ul className="space-y-2 font-mono text-xs text-[#8A8D93]">
              {event.rules.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#E71D36]">0{i + 1}.</span>
                  <span className="text-[#EBE6DC]/90">{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-[10px] tracking-widest text-[#8A8D93]">
                CASE FILE OFFICERS (COORDINATORS):
              </div>
              <div className="flex flex-wrap gap-4 font-mono text-xs">
                {event.coordinators.map((c, idx) => (
                  <a
                    key={idx}
                    href={`tel:${c.phone}`}
                    className="flex items-center gap-1.5 text-[#EBE6DC] hover:text-[#00F0FF]"
                  >
                    <Phone className="w-3 h-3 text-[#E71D36]" />
                    <span>{c.name} ({c.phone})</span>
                  </a>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onSelectRegister(event.title);
              }}
              className="px-6 py-3 bg-[#E71D36] hover:bg-[#c8152b] text-white font-mono text-xs font-bold tracking-widest uppercase flex items-center gap-2 shadow-neon transition-all"
            >
              <span>ENLIST FOR THIS CASE</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RulebookModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  const handleDownloadRulebook = () => {
    const content = [
      `====================================================================`,
      `AF2K27 SYMPOSIUM — CLASSIFIED HAWKINS LAB RULEBOOK DOSSIER`,
      `Dates: ${SYMPOSIUM_CONFIG.dates} | Venue: ${SYMPOSIUM_CONFIG.venueName}`,
      `Registration Pass: ${SYMPOSIUM_CONFIG.registrationFee}`,
      `====================================================================\n`,
      ...SYMPOSIUM_CONFIG.events.map(
        (ev) =>
          `[${ev.caseCode}] ${ev.title} (${ev.category})\nTiming: ${ev.timing} | Venue: ${ev.venue} | Prize: ${ev.prizePool}\nRules:\n` +
          ev.rules.map((r, i) => `  ${i + 1}. ${r}`).join('\n') +
          `\n`
      ),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AF2K27_Classified_Rulebook_Dossier.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-lg">
      <div className="w-full max-w-2xl border-2 border-[#00F0FF] bg-[#070910] p-6 sm:p-10 text-[#EBE6DC] shadow-rift max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#00F0FF]" />
            <h3 className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#00F0FF]">
              AF2K27 MASTER SYMPOSIUM DIRECTIVES & RULEBOOK
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 border border-white/20 hover:border-[#E71D36]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-6 space-y-3 font-mono text-xs text-[#EBE6DC]/90 leading-relaxed">
           <p>A maximum of 26 participants per department is permitted from each participating college.</p>
     <p>Registration Process: Both solo and team registrations are accepted (subject to individual event team size limits).</p>
    <p> On-spot registration opens at 8:30 AM and closes strictly at 9:15 AM at the Multipurpose Auditorium.</p>
     <p>Event Participation Limit: A participant may take part in a maximum of two events in total: one Technical event and one NonTechnical event.</p>
     <p>Exclusivity Rule: Participants registering for Vecnas Paradox (Buildathon – Flagship Event) or Arcade Draft (IPL Auction) are strictly not permitted to participate in any other event.</p>
    <p> Mandatory Verification Documents: All participants must carry a valid College ID Card along with a Bonafide Certificate (mandatory).</p>
     <p>Online-registered participants must additionally produce their Hawkins ID Pass as proof of registration receipt.</p>
     <p>Dress Code: Boys: Formal attire must be strictly maintained. Girls: Chudithar or Top with Shawl must be worn.</p>
     <p>Event-Specific Exception: Participants of Surfer Boy Pitch (Adzap) and Hellfire Boardroom (Corporate Walk) may dress according to their respective event criteria.</p>
     <p>Hospitality: Refreshments and lunch will be provided to all registered participants.</p>
     <p>Campus Discipline & Access: Only registered participants and accompanying faculty members from the respective colleges will be entertained inside the event premises. Outsiders or unauthorized visitors are strictly prohibited to prevent unnecessary commotion.</p>
     <p>Finality: Any form of malpractice, violation of rules, or campus indiscipline will result in immediate disqualification. The decision of the judges and event heads shall be final and binding</p>
 
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-white/10">
          <button
            onClick={handleDownloadRulebook}
            className="px-5 py-2.5 bg-[#00F0FF] text-black font-mono text-xs font-bold tracking-widest flex items-center gap-2 hover:bg-white transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>DOWNLOAD COMPLETE DOSSIER (.TXT)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
