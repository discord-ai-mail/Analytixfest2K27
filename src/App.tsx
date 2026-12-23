import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useAuth } from './auth/AuthProvider';
import { supabase } from './lib/supabase';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowUpRight,
  Radio,
  Printer,
  Download,
  Search,
  Scissors,
  QrCode,
  Globe,
  Instagram,
  Mail,
  Phone,
} from 'lucide-react';
import { UpsideDownWorld } from './components/canvas/UpsideDownWorld';
import { ClassifiedHUD } from './components/ui/ClassifiedHUD';
import { EventCaseFileModal, RulebookModal } from './components/ui/DossierModals';
import { SYMPOSIUM_CONFIG, SymposiumEvent, validateEventSelection } from './data/af2k27Data';
import { scrollState } from './store/scrollStore';
import { soundEngine } from './utils/soundEngine';
import { AdminLogsModal } from './components/ui/AdminLogsModal';
import { QRCodeSVG } from 'qrcode.react';
import { EventHeadDashboardModal } from './components/ui/EventHeadDashboardModal';
import { ParticipantDashboardModal } from './components/ui/ParticipantDashboardModal';
import { AdminDeskConsoleModal } from './components/ui/AdminDeskConsoleModal';

function validateFullCollegeName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Institution / College name is required.';
  }
  if (trimmed.length < 15) {
    return `Enter the full official college name (at least 15 characters; currently ${trimmed.length}). Do not use shortened forms or acronyms.`;
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    return 'Enter the complete official college name (at least two words), not a short code.';
  }
  if (trimmed === trimmed.toUpperCase() && trimmed.length < 22) {
    return 'Avoid all-caps abbreviations. Type the full official college name.';
  }
  return null;
}

function validateStrictEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return 'Enter a valid email address (e.g., participant@gmail.com).';
  }
  return null;
}

function getSocialIcon(href: string) {
  if (href.includes('instagram.com')) {
    return <Instagram className="w-3.5 h-3.5 text-[#E71D36] shrink-0" />;
  }
  if (href.startsWith('mailto:')) {
    return <Mail className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />;
  }
  if (href.startsWith('tel:')) {
    return <Phone className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />;
  }
  return <Globe className="w-3.5 h-3.5 text-[#8A8D93] shrink-0" />;
}

gsap.registerPlugin(ScrollTrigger);

class ThermalPrinterAudio {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playPrinterFeed() {
    this.init();
    if (!this.ctx) return;

    const duration = 1.8;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const noise = Math.random() * 2 - 1;
      const pulse = Math.sin(i * 0.08) > 0.6 ? 1 : 0;
      data[i] = noise * 0.15 * pulse;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noiseNode.start();
  }

  playPaperTear() {
    this.init();
    if (!this.ctx) return;

    const duration = 0.35;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2500;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    source.start();
  }
}

const printerAudio = new ThermalPrinterAudio();
const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/BYhTYmtmDfk1u67LcVGKan';
const WHATSAPP_COMMUNITY_QR = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
  WHATSAPP_COMMUNITY_URL
)}`;

const WhatsAppCommunityCard: React.FC = () => (
  <div className="print-hide mt-4 p-4 bg-[#0D1522]/90 border border-[#25D366]/40 rounded-lg text-center space-y-3">
    <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#25D366] font-bold">
      OFFICIAL WHATSAPP COMMUNITY
    </div>
    <div className="font-display text-sm font-black text-[#EEF2F7]">
      AnalytixFest 2K27
    </div>

    <div className="flex justify-center">
      <div className="bg-white p-2 rounded-md inline-block">
        <img
          src={WHATSAPP_COMMUNITY_QR}
          alt="AnalytixFest 2K27 WhatsApp Community QR"
          width={140}
          height={140}
          loading="lazy"
          className="w-36 h-36 object-contain block"
        />
      </div>
    </div>

    <a
      href={WHATSAPP_COMMUNITY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-[#25D366] hover:bg-[#20bd5a] text-[#050508] font-mono text-xs font-bold tracking-wider rounded transition-colors"
    >
      JOIN WHATSAPP COMMUNITY →
    </a>

    <p className="font-mono text-[10px] text-[#9AA5B4]">
      Event updates, timings & announcements inga thaan varum.
    </p>
  </div>
);


interface RegistrationRecord {
  registrationId: string;
  proofSubmitted: boolean;
  passCode: string;
  name: string;
  college: string;
  department: string;
  year: string;
  email: string;
  regType: 'individual' | 'team';
  paymentMode: 'online' | 'onspot';
  paymentStatus: 'PENDING' | 'PENDING_ONSPOT' | 'PAID' | 'FAILED' | 'REFUNDED';
  selectedEvents: string[];
  registeredAt: string;
  participantCount: number;
  amount: number;
}

interface ParticipantDraft {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  academic_year: string;
  food_preference: 'VEG' | 'NON_VEG';
}

interface RegistrationEventRule {
  id: string;
  title: string;
  category: 'FLAGSHIP' | 'TECHNICAL' | 'NON-TECHNICAL';
  is_flagship: boolean;
  min_team_size: number;
  max_team_size: number;
}
function isExclusiveEvent(
  eventId: string,
  eventTitle: string,
  rule?: RegistrationEventRule
): boolean {
  const isFlagship = Boolean(
    rule?.is_flagship || (rule?.category as string) === 'FLAGSHIP'
  );
  const isArcadeDraft =
    /arcade[\s-_]*draft/i.test(eventId) ||
    /arcade[\s-_]*draft/i.test(eventTitle) ||
    /arcade[\s-_]*draft/i.test(rule?.title ?? '');

  return isFlagship || isArcadeDraft;
}

function getEventSelectionError(
  candidateTitles: string[],
  rules: RegistrationEventRule[]
): string | null {
  if (candidateTitles.length === 0) {
    return 'SELECTION ERROR: Please select at least one event.';
  }

  const mapped = candidateTitles.map((title) => {
    const sympEvent = SYMPOSIUM_CONFIG.events.find((item) => item.title === title);
    const rule = sympEvent ? rules.find((r) => r.id === sympEvent.id) : undefined;
    return { title, sympEvent, rule };
  });

  if (mapped.some((item) => !item.sympEvent || !item.rule)) {
    return 'EVENT RULES ARE STILL LOADING. Please wait a moment and try again.';
  }

  const exclusiveItems = mapped.filter((item) =>
    isExclusiveEvent(item.sympEvent!.id, item.title, item.rule)
  );

  if (exclusiveItems.length > 0) {
    if (mapped.length > 1) {
      return 'RESTRICTION: Flagship or Arcade Draft must be selected alone—no other events can be combined with it.';
    }
    return null;
  }

  const techCount = mapped.filter((item) => item.rule!.category === 'TECHNICAL').length;
  const nonTechCount = mapped.filter(
    (item) => item.rule!.category === 'NON-TECHNICAL'
  ).length;

  if (techCount > 1) {
    return 'SELECTION LIMIT: You can select at most ONE Technical event.';
  }
  if (nonTechCount > 1) {
    return 'SELECTION LIMIT: You can select at most ONE Non-Technical event.';
  }
  if (mapped.length > 2) {
    return 'SELECTION LIMIT: Select at most one Technical and one Non-Technical event.';
  }

  return null;
}

export function App() {
  const [selectedEvent, setSelectedEvent] = useState<SymposiumEvent | null>(null);
  const [rulebookOpen, setRulebookOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'FLAGSHIP' | 'TECHNICAL' | 'NON-TECHNICAL'>('ALL');

  const { user, role, loading: authLoading, roleLoading } = useAuth();
  const [operativeCollege, setOperativeCollege] = useState('');
  const [collegeTouched, setCollegeTouched] = useState(false);
  const [operativeDepartment, setOperativeDepartment] = useState('');
  const [departmentTouched, setDepartmentTouched] = useState(false);
  const departmentLength = operativeDepartment.trim().replace(/\s+/g, ' ').length;
  const departmentError = departmentLength < 5 || departmentLength > 80
    ? 'Enter the full department name (5 to 80 characters).' : null;
  const [feeLoadFailed, setFeeLoadFailed] = useState(false);
  const [participantFee, setParticipantFee] = useState<number | null>(null);
  const [feeRequest, setFeeRequest] = useState(0);
  useEffect(() => {
    let active = true;
    setFeeLoadFailed(false);
    setParticipantFee(null);
    const loadFee = async () => {
      const { data, error } = await supabase.from('symposium_settings')
        .select('registration_fee_per_participant').eq('id', 'AF2K27').maybeSingle();
      let fee = Number(data?.registration_fee_per_participant);
      if (error || !Number.isFinite(fee) || fee <= 0) {
        const fallback = await supabase.rpc('af2k27_registration_fee');
        fee = fallback.error ? NaN : Number(fallback.data);
      }
      if (!active) return;
      if (Number.isFinite(fee) && fee > 0) setParticipantFee(fee);
      else setFeeLoadFailed(true);
    };
    void loadFee().catch(() => { if (active) setFeeLoadFailed(true); });
    return () => { active = false; };
  }, [feeRequest, user?.id]);
  const [paymentMode, setPaymentMode] = useState<'online' | 'onspot'>('online');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [eventRules, setEventRules] = useState<RegistrationEventRule[]>([]);
  const [participants, setParticipants] = useState<ParticipantDraft[]>([]);
  const [eventRosterIds, setEventRosterIds] = useState<Record<string, string[]>>({});
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberEmailTouched, setMemberEmailTouched] = useState(false);
  const [memberPhone, setMemberPhone] = useState('');
  const [memberYear, setMemberYear] = useState('UG I');
  const [memberFoodPreference, setMemberFoodPreference] = useState<'VEG' | 'NON_VEG'>('VEG');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [referralIdInput, setReferralIdInput] = useState('');
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);

  const [isPrinting, setIsPrinting] = useState(false);
  const [paperEjected, setPaperEjected] = useState(false);
  const [paperTorn, setPaperTorn] = useState(false);
  const [currentPass, setCurrentPass] = useState<RegistrationRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [adminLogsOpen, setAdminLogsOpen] = useState(false);
  const [deskConsoleOpen, setDeskConsoleOpen] = useState(false);
  const [evalDashboardOpen, setEvalDashboardOpen] = useState(false);
  const [participantDashboardOpen, setParticipantDashboardOpen] = useState(false);
  const [registrationPopupOpen, setRegistrationPopupOpen] = useState(false);
  const [upiRefId, setUpiRefId] = useState('');
  const [savingProof, setSavingProof] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const uploadedProof = useRef<{ file: File; registrationId: string; path: string } | null>(null);
  useEffect(() => {
    setCurrentPass(null);
    setUpiRefId('');
    setProofFile(null);
    uploadedProof.current = null;
  }, [user?.id]);

  const [notification, setNotification] = useState<{
    message: string;
    type: 'error' | 'warning' | 'success';
  } | null>(null);

  const collegeLiveError = collegeTouched ? validateFullCollegeName(operativeCollege) : null;
  const collegeCharCount = operativeCollege.trim().length;
  const memberEmailLiveError =
    memberEmailTouched && memberEmail.trim().length > 0
      ? validateStrictEmail(memberEmail)
      : null;

  const handleAuthSuccess = (action: 'signin' | 'signup', userEmail: string) => {
    if (action === 'signup') {
      showNotification(
        `PARTICIPANT ACCOUNT CREATED SUCCESSFULLY (${userEmail}).`,
        'success'
      );
    } else {
      showNotification(
        `LOGIN SUCCESS: Welcome back, ${userEmail}.`,
        'success'
      );
    }
  };

  const SBI_UPI_ID = 'abi347489@oksbi';
  const PAYEE_NAME = 'ANALYTIXFEST 2K27';

  const [draftRef] = useState(() => crypto.randomUUID());
  const txnRef = currentPass?.paymentStatus === 'PENDING' ? currentPass.passCode : draftRef;
  const rosterCount = new Set(selectedEvents.flatMap(title => {
    const event = SYMPOSIUM_CONFIG.events.find(item => item.title === title);
    return eventRosterIds[event?.id ?? ''] ?? [];
  })).size;
  const quotedAmount = participantFee === null ? null : rosterCount * participantFee;
  const qrAmount = currentPass?.paymentStatus === 'PENDING' ? currentPass.amount : quotedAmount;

  const upiPaymentUri = `upi://pay?pa=${encodeURIComponent(SBI_UPI_ID)}&pn=${encodeURIComponent(
    PAYEE_NAME
  )}&am=${qrAmount}&cu=INR&tr=${encodeURIComponent(txnRef)}&tn=${encodeURIComponent(
    `ANALYTIXFEST 2K27 ${txnRef}`
  )}`;

  const pendingId = currentPass?.paymentMode === 'online' && currentPass.paymentStatus === 'PENDING'
    ? currentPass.registrationId : null;

  const watchedRegistrationId = currentPass?.registrationId;
  useEffect(() => {
    if (!watchedRegistrationId) return;
    let active = true;
    const refresh = async () => {
      const { data } = await supabase.from('payments').select('status')
        .eq('registration_id', watchedRegistrationId).maybeSingle();
      if (active && data?.status) {
        setCurrentPass(prev => prev?.registrationId === watchedRegistrationId && prev.paymentStatus !== data.status
          ? { ...prev, paymentStatus: data.status } : prev);
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 15000);
    return () => { active = false; window.clearInterval(timer); };
  }, [watchedRegistrationId]);

  useEffect(() => {
    if (currentPass?.paymentMode === 'online' && currentPass.paymentStatus === 'PAID') {
      triggerPrinterMechanism(currentPass);
      showNotification('Payment confirmed. Your event pass is ready.', 'success');
    }
  }, [currentPass]);

  const showNotification = (
    message: string,
    type: 'error' | 'warning' | 'success' = 'error'
  ) => {
    setNotification({ message, type });
  };

  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [notification]);

  const [backgroundMusicOn, setBackgroundMusicOn] = useState(false);
  const [backgroundMuted, setBackgroundMuted] = useState(false);

  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const printerChassisRef = useRef<HTMLDivElement>(null);
  const receiptPaperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    scrollState.reducedMotion = mediaQuery.matches;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ progress, velocity }: { progress: number; velocity: number }) => {
      scrollState.progress = progress;
      scrollState.velocity = velocity;

      if (progress < 0.13) scrollState.activeScene = 1;
      else if (progress < 0.27) scrollState.activeScene = 2;
      else if (progress < 0.42) scrollState.activeScene = 3;
      else if (progress < 0.57) scrollState.activeScene = 4;
      else if (progress < 0.77) scrollState.activeScene = 5;
      else if (progress < 0.90) scrollState.activeScene = 6;
      else scrollState.activeScene = 7;

      ScrollTrigger.update();
    });

    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const handlePointerMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      scrollState.pointerX = nx;
      scrollState.pointerY = ny;

      if (cursorDotRef.current && cursorRingRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        cursorRingRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    window.addEventListener('mousemove', handlePointerMove);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadRegistrationRules = async () => {
      const { data, error } = await supabase
        .from('events')
        .select('id,title,category,is_flagship,min_team_size,max_team_size')
        .eq('is_active', true)
        .order('display_order', { ascending: true });
      if (!active) return;
      if (error) {
        console.error('[AF2K27] Could not load event registration rules:', error);
        showNotification('EVENT CATALOGUE ERROR: Could not load event rules from Supabase. Please refresh and try again.');
        return;
      }
      setEventRules((data ?? []) as RegistrationEventRule[]);
    };
    void loadRegistrationRules();
    return () => { active = false; };
  }, []);

  const handleBackgroundMusicToggle = async () => {
    try {
      if (backgroundMusicOn) {
        soundEngine.pauseBackgroundMusic();
        setBackgroundMusicOn(false);
      } else {
        await soundEngine.startBackgroundMusic();
        setBackgroundMusicOn(true);
      }
    } catch (error) {
      console.error('Background music could not start:', error);
    }
  };

  const handleBackgroundMute = () => {
    const muted = soundEngine.toggleBackgroundMute();
    setBackgroundMuted(muted);
  };

  const handleJumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el && lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectRegisterForEvent = (eventTitle: string) => {
    const event = SYMPOSIUM_CONFIG.events.find(item => item.title === eventTitle);
    if (event && !selectedEvents.includes(eventTitle)) handleEventToggle(event.title, event.id);
    handleJumpToSection('scene-06');
  };

  const getEventRule = (eventId: string) => eventRules.find(rule => rule.id === eventId);

 const handleEventToggle = (eventTitle: string, eventId: string) => {
  setErrorMessage(null);
  const rule = getEventRule(eventId);
  if (!rule) {
    showNotification('EVENT RULES ARE STILL LOADING. Please wait a moment and try again.');
    return;
  }

  if (selectedEvents.includes(eventTitle)) {
    setSelectedEvents(selectedEvents.filter((title) => title !== eventTitle));
    setEventRosterIds((current) => {
      const next = { ...current };
      delete next[eventId];
      return next;
    });
    return;
  }

  const nextSelection = [...selectedEvents, eventTitle];
  const selectionError = getEventSelectionError(nextSelection, eventRules);
  if (selectionError) {
    showNotification(selectionError, 'warning');
    return;
  }

  setSelectedEvents(nextSelection);
  setEventRosterIds((current) => ({ ...current, [eventId]: [] }));
};
  const handleAddParticipant = () => {
    setErrorMessage(null);
    const name = memberName.trim().replace(/\s+/g, ' ');
    const email = memberEmail.trim().toLowerCase();
   

    if (name.length < 2 || name.length > 100 || !/^\p{L}[\p{L}\p{M} .\u2019'-]*$/u.test(name) ||
        (name.match(/\p{L}/gu) ?? []).length < 2) {
      showNotification('PARTICIPANT ERROR: Enter your full name using letters, spaces, initials, apostrophes or hyphens.');
      return;
    }

    const phone = memberPhone.trim().replace(/[ ()-]/g, '');
    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      showNotification('Enter a phone number containing 10 to 15 digits, optionally starting with +.');
      return;
    }
    if (participants.some(person => person.phone.replace(/\D/g, '') === phone.replace(/\D/g, ''))) {
      showNotification('Each participant needs a different phone number.');
      return;
    }
    const emailError = validateStrictEmail(email);
    if (emailError) {
      setMemberEmailTouched(true);
      showNotification(`PARTICIPANT EMAIL ERROR: ${emailError}`);
      return;
    }

    if (participants.some(person => person.email.toLowerCase() === email)) {
      showNotification('DUPLICATE EMAIL: Add each person once, then assign that person to multiple event rosters using the checkboxes.');
      return;
    }

    const person: ParticipantDraft = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      full_name: name,
      email,
      phone,
      academic_year: memberYear,
      food_preference: memberFoodPreference,
    };
    setParticipants(current => [...current, person]);
    setMemberName('');
    setMemberEmail('');
    setMemberEmailTouched(false);
    setMemberPhone('');
  };

  const handleRemoveParticipant = (participantId: string) => {
    setParticipants(current => current.filter(person => person.id !== participantId));
    setEventRosterIds(current => Object.fromEntries(
      Object.entries(current).map(([eventId, ids]) => [eventId, ids.filter(id => id !== participantId)])
    ));
  };

  const handleRosterToggle = (eventId: string, participantId: string) => {
    setEventRosterIds(current => {
      const roster = current[eventId] ?? [];
      const nextRoster = roster.includes(participantId)
        ? roster.filter(id => id !== participantId)
        : [...roster, participantId];
      return { ...current, [eventId]: nextRoster };
    });
  };

  const handleLookupReferralId = async () => {
    setLookupMessage(null);
    const cleanId = referralIdInput.trim().toUpperCase();
    if (!cleanId) return;

    if (!user) {
      setLookupMessage(
        'SIGN IN REQUIRED: Sign in with the account used for this registration.'
      );
      return;
    }

    const { data, error } = await supabase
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
          academic_year
        ),
        event_entries(
          event_id,
          events(title)
        ),
        payments(
          method,
          status,
          metadata,
          amount,
          currency
        )
      `)
      .eq('registration_code', cleanId)
      .eq('created_by', user.id)
      .maybeSingle();

    if (error) {
      console.error('[AF2K27] Registration lookup failed:', error);
      setLookupMessage(
        'LOOKUP ERROR: Could not retrieve this registration. Please try again.'
      );
      return;
    }

    if (!data) {
      setLookupMessage(
        'ID NOT FOUND OR NOT ACCESSIBLE: Sign in with the account that submitted this registration.'
      );
      return;
    }

    const people = (data.registration_participants ?? []) as Array<{
      full_name: string;
      email: string | null;
      academic_year: string | null;
    }>;

    const eventRows = (data.event_entries ?? []) as Array<{
      event_id: string;
      events: { title: string } | { title: string }[] | null;
    }>;

    const payment = (data.payments ?? [])[0] as
      | {
          method: string;
          status: RegistrationRecord['paymentStatus'];
          metadata?: { proof_screenshot_path?: string };
          amount: number;
          currency: string;
        }
      | undefined;

    const record: RegistrationRecord = {
      registrationId: data.id,
      proofSubmitted: Boolean(payment?.metadata?.proof_screenshot_path),
      passCode: data.registration_code,
      name: people[0]?.full_name ?? 'Registered Participant',
      college: data.college_name,
      department: data.department_name,
      year: people[0]?.academic_year ?? '—',
      email: people[0]?.email ?? '',
      regType: data.registration_type === 'TEAM' ? 'team' : 'individual',
      paymentMode: payment?.method === 'ON_SPOT' ? 'onspot' : 'online',
      paymentStatus: payment?.status ?? 'PENDING',
      selectedEvents: eventRows.map(
        row => (Array.isArray(row.events) ? row.events[0]?.title : row.events?.title) ?? row.event_id
      ),
      registeredAt: data.created_at,
      participantCount: people.length,
      amount: Number(payment?.amount ?? 0),
    };

    setCurrentPass(record);
    setPaperEjected(false);
    if (record.paymentMode === 'onspot') triggerPrinterMechanism(record);
    setUpiRefId('');
    setProofFile(null);

    setLookupMessage(
      `REGISTRATION FOUND: ${record.passCode} — ${record.participantCount} participant(s).`
    );

    soundEngine.playHoverPulse();
  };

  const handleGeneratePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingId || isSubmitting) return;
    setErrorMessage(null);
    setNotification(null);

    if (authLoading || roleLoading) {
      showNotification(
        'AUTHENTICATION CHECK IN PROGRESS. Please wait a moment.',
        'warning'
      );
      return;
    }
    if (!user || role !== 'PARTICIPANT') {
      showNotification(
        'SIGN-IN REQUIRED: Sign in with a Participant account before submitting a registration.',
        'error'
      );
      return;
    }

    // Validate full college name (minimum 15 chars, no acronyms/shortened versions)
    const collegeError = validateFullCollegeName(operativeCollege);
    if (collegeError) {
      setCollegeTouched(true);
      showNotification(`COLLEGE NAME ERROR: ${collegeError}`, 'error');
      return;
    }

    if (departmentError) {
      setDepartmentTouched(true);
      showNotification(
        departmentError,
        'error'
      );
      return;
    }

    if (selectedEvents.length === 0) {
      showNotification(
        'SELECTION ERROR: Please select at least one event.',
        'error'
      );
      return;
    }
    const eventComboError = getEventSelectionError(selectedEvents, eventRules);
if (eventComboError) {
  showNotification(eventComboError, 'error');
  return;
}

    if (participants.length === 0) {
      showNotification(
        'PARTICIPANT ERROR: Add the participants before assigning event rosters.',
        'error'
      );
      return;
    }

    // Re-validate every participant email before submitting
    for (const person of participants) {
      const pEmailErr = validateStrictEmail(person.email);
      if (pEmailErr) {
        showNotification(
          `INVALID EMAIL FOR ${person.full_name}: ${pEmailErr}`,
          'error'
        );
        return;
      }
    }

    const selectedEventObjects = selectedEvents
      .map(title => SYMPOSIUM_CONFIG.events.find(item => item.title === title))
      .filter((item): item is SymposiumEvent => Boolean(item));

    const selectedRules = selectedEventObjects
      .map(item => getEventRule(item.id))
      .filter((item): item is RegistrationEventRule => Boolean(item));

    const selectionError = validateEventSelection(selectedEventObjects.map(event => event.id));
    if (selectionError || selectedRules.length !== selectedEvents.length) {
      showNotification(selectionError ?? 'Event rules unavailable. Refresh before registering.');
      return;
    }

    let payloadEvents: Array<{
      event_id: string;
      participants: Array<{ full_name: string; email: string; phone: string | null; academic_year: string }>;
    }>;
    try {
      payloadEvents = selectedEventObjects.map(event => {
        const rule = getEventRule(event.id);
        const rosterIds = eventRosterIds[event.id] ?? [];
        const roster = rosterIds
          .map(id => participants.find(person => person.id === id))
          .filter((person): person is ParticipantDraft => Boolean(person));
        if (!rule || roster.length < rule.min_team_size || roster.length > rule.max_team_size) {
          throw new Error(`${event.title}: assign ${rule?.min_team_size ?? '?'} to ${rule?.max_team_size ?? '?'} participants before submitting.`);
        }
        return {
          event_id: event.id,
          participants: roster.map(person => ({
            full_name: person.full_name.trim().replace(/\s+/g, ' '),
            email: person.email.trim().toLowerCase(),
            phone: person.phone || null,
            academic_year: person.academic_year,
            food_preference: person.food_preference,
          })),
        };
      });
    } catch (error) {
      showNotification(error instanceof Error ? error.message : 'Please check each event roster.');
      return;
    }

    const uniquePeople = new Map<string, ParticipantDraft>();
    payloadEvents.forEach(event => event.participants.forEach(person => {
      const matchingPerson = participants.find(item => item.email.toLowerCase() === person.email.toLowerCase());
      if (matchingPerson) uniquePeople.set(person.email.toLowerCase(), matchingPerson);
    }));
    const participantCount = uniquePeople.size;
    if (participantCount === 0) {
      showNotification('ROSTER ERROR: At least one participant must be assigned to an event.');
      return;
    }

    const cleanCollege = operativeCollege.trim().replace(/\s+/g, ' ');
    const cleanDepartment = operativeDepartment.trim().replace(/\s+/g, ' ');

    const registrationPayload = {
      college_name: cleanCollege,
      department_name: cleanDepartment,
      payment_method: paymentMode,
      events: payloadEvents,
    };

    setIsSubmitting(true);
    try {
      if (paymentMode === 'online' && !quotedAmount) throw new Error('The payment amount is unavailable. Refresh and try again.');
      const evidence = paymentMode === 'online'
        ? { proof_path: await uploadPaymentProof('draft'), utr: upiRefId, quoted_amount: quotedAmount }
        : {};
      const { data, error } = await supabase.functions.invoke('submit-registration', {
        body: { registration: { ...registrationPayload, ...evidence } },
      });
      if (error) {
        let message = error.message || 'Registration submission failed.';
        try {
          const context = (error as any).context;
          if (context && typeof context.json === 'function') {
            const body = await context.json();
            if (body?.error) message = body.error;
          }
        } catch { /* keep the original function error */ }
        throw new Error(message);
      }
      if (data?.error) throw new Error(data.error);
      const saved = data?.registration;
      if (!saved?.registration_code) {
        throw new Error('The server did not return a registration code. No pass was printed.');
      }

      const primary = Array.from(uniquePeople.values())[0];
      const record: RegistrationRecord = {
        registrationId: saved.registration_id,
        proofSubmitted: paymentMode === 'online',
        passCode: saved.registration_code,
        name: primary.full_name,
        college: saved.college_name,
        department: saved.department_name,
        year: primary.academic_year,
        email: primary.email,
        regType: participantCount > 1 ? 'team' : 'individual',
        paymentMode,
        paymentStatus: saved.payment_status,
        selectedEvents: selectedEventObjects.map((event) => event.title),
        registeredAt: new Date().toISOString(),
        participantCount: Number(saved.participant_count ?? participantCount),
        amount: Number(saved.amount ?? participantCount * 250),
      };

      setCurrentPass(record);
      setRegistrationPopupOpen(true); 
      setProofFile(null);
      setUpiRefId('');
      uploadedProof.current = null;
      setPaperEjected(false);
      if (paymentMode === 'onspot') {
        triggerPrinterMechanism(record);
        showNotification(
          `REGISTRATION SAVED: ${record.passCode}. Payment status: ${record.paymentStatus}.`,
          'success'
        );
      } else {
        showNotification(
          `REGISTRATION SAVED (${record.passCode}). Your events and payment proof are saved. Payment is pending manual review.`,
          'warning'
        );
      }
    } catch (err) {
      showNotification(
        err instanceof Error ? err.message : 'Registration failed. Please try again.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const uploadPaymentProof = async (scope: string) => {
    if (!user || !/^\d{12}$/.test(upiRefId) || !proofFile) {
      throw new Error('Enter the 12-digit UTR and attach the payment screenshot.');
    }
    const extension = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[proofFile.type];
    if (!extension || !proofFile.size || proofFile.size > 5 * 1024 * 1024) {
      throw new Error('Choose a PNG, JPEG or WebP screenshot up to 5 MB.');
    }
    const cached = uploadedProof.current;
    if (cached?.registrationId === scope && cached.file === proofFile) return cached.path;
    const path = `${user.id}/${scope}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('manual-payment-proofs').upload(path, proofFile);
    if (error) throw new Error(error.message);
    uploadedProof.current = { file: proofFile, registrationId: scope, path };
    return path;
  };

  const paymentFields = (
    <div className="space-y-3">
      <div className="inline-block bg-white p-3"><QRCodeSVG value={upiPaymentUri} size={128} /></div>
      <p>INR {qrAmount} / {PAYEE_NAME} / {SBI_UPI_ID}</p>
      <label className="block">12-digit UTR
        <input required inputMode="numeric" pattern="[0-9]{12}" maxLength={12} value={upiRefId}
          onChange={e => setUpiRefId(e.target.value.trim())} className="block bg-black border p-2" />
      </label>
      <label className="block">Payment screenshot showing the UTR (PNG, JPEG or WebP, up to 5 MB)
        <input required type="file" accept="image/png,image/jpeg,image/webp" className="block"
          onChange={e => setProofFile(e.target.files?.[0] ?? null)} />
      </label>
    </div>
  );

  const submitProof = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !pendingId || savingProof) return;
    setSavingProof(true);
    try {
      const path = await uploadPaymentProof(pendingId);
      const { error } = await supabase.rpc('submit_manual_payment_proof', {
        p_registration_id: pendingId, p_utr: upiRefId, p_path: path,
      });
      if (error) throw error;
      setCurrentPass(prev => prev?.registrationId === pendingId ? { ...prev, proofSubmitted: true } : prev);
      showNotification('Payment proof saved. Your entry is pending manual verification.', 'success');
    } catch (error) {
      showNotification(error && typeof error === 'object' && 'message' in error
        ? String(error.message) : 'Could not save payment proof. Check your entry and retry.');
    } finally {
      setSavingProof(false);
    }
  };

  const triggerPrinterMechanism = (record: RegistrationRecord) => {
    setIsPrinting(true);
    setPaperEjected(false);
    setPaperTorn(false);

    printerAudio.playPrinterFeed();

    if (printerChassisRef.current) {
      gsap.to(printerChassisRef.current, {
        x: '+=2',
        y: '+=2',
        repeat: 18,
        yoyo: true,
        duration: 0.06,
        ease: 'power1.inOut',
        onComplete: () => {
          if (printerChassisRef.current) {
            gsap.set(printerChassisRef.current, { x: 0, y: 0 });
          }
        },
      });
    }

    setTimeout(() => {
      setIsPrinting(false);
      setPaperEjected(true);
      if (receiptPaperRef.current) {
        gsap.fromTo(
          receiptPaperRef.current,
          { height: 0, opacity: 0, y: -20 },
          { height: 'auto', opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }
        );
      }
    }, 1800);
  };

  const handleTearOffReceipt = () => {
    if (!receiptPaperRef.current || paperTorn) return;

    printerAudio.playPaperTear();
    setPaperTorn(true);

    gsap.to(receiptPaperRef.current, {
      y: 120,
      rotation: 8,
      scale: 1.02,
      duration: 0.6,
      ease: 'bounce.out',
    });
  };

  const handleDownloadReceiptAsPNG = async () => {
    if (!receiptPaperRef.current) return;
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(receiptPaperRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FAFAFA',
      });
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `${currentPass?.passCode || 'HK-2K27'}_Clearance_Pass.png`;
      link.click();
      soundEngine.playRiftThunder();
    } catch (err) {
      console.error('Failed to capture pass:', err);
    }
  };

  const filteredEvents = SYMPOSIUM_CONFIG.events.filter((ev) =>
    filterCategory === 'ALL' ? true : ev.category === filterCategory
  );

  return (
    <div className="relative min-h-screen bg-[#050508] text-[#EBE6DC] selection:bg-[#E71D36]">
      <div className="fixed bottom-5 right-5 z-[80] flex items-center gap-2 border border-[#E71D36]/50 bg-[#050508]/90 backdrop-blur-md px-3 py-2 print-hide">
        <span className="font-mono text-[10px] tracking-widest text-[#8A8D93]">BACKGROUND AUDIO</span>
        <button
          type="button"
          onClick={handleBackgroundMusicToggle}
          className="px-3 py-2 border border-[#E71D36]/60 text-[#EBE6DC] font-mono text-[10px] tracking-widest hover:bg-[#E71D36] transition-colors"
          aria-label={backgroundMusicOn ? 'Pause background music' : 'Play background music'}
        >
          {backgroundMusicOn ? 'Ⅱ PAUSE' : '▶ PLAY'}
        </button>
        <button
          type="button"
          onClick={handleBackgroundMute}
          className="px-2 py-2 border border-white/20 text-[#EBE6DC] font-mono text-[10px] tracking-widest hover:border-[#00F0FF] transition-colors"
          aria-label={backgroundMuted ? 'Unmute background music' : 'Mute background music'}
        >
          {backgroundMuted ? 'UNMUTE' : 'MUTE'}
        </button>
      </div>
      {notification && (
        <div className="fixed top-6 right-6 z-[9999] w-[calc(100%-2rem)] max-w-md">
          <div
            className={`border-2 bg-[#070910]/95 backdrop-blur-xl p-5 shadow-2xl ${
              notification.type === 'error'
                ? 'border-[#E71D36] shadow-[0_0_25px_rgba(231,29,54,0.35)]'
                : notification.type === 'warning'
                ? 'border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.25)]'
                : 'border-[#00F0FF] shadow-[0_0_25px_rgba(0,240,255,0.25)]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="text-xl font-bold">
                {notification.type === 'error'
                  ? '✕'
                  : notification.type === 'warning'
                  ? '⚠'
                  : '✓'}
              </div>

              <div className="flex-1">
                <div className="font-mono text-xs font-bold tracking-widest mb-2 text-[#00F0FF]">
                  {notification.type === 'error'
                    ? 'ACCESS DENIED'
                    : notification.type === 'warning'
                    ? 'SYSTEM WARNING'
                    : 'CLEARANCE CONFIRMED'}
                </div>

                <p className="font-mono text-xs text-[#EBE6DC]">
                  {notification.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNotification(null)}
                className="text-[#8A8D93] hover:text-white text-lg"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        @media print {
          @page {
            size: portrait;
            margin: 10mm;
          }
          body, html {
            background: #ffffff !important;
            color: #000000 !important;
            height: 100% !important;
            overflow: visible !important;
          }
          body > *:not(#print-wrapper) {
            display: none !important;
          }
          #print-wrapper {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            z-index: 999999 !important;
          }
          #single-page-badge-print {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            background: #ffffff !important;
            color: #000000 !important;
            border: 2px solid #000000 !important;
            box-shadow: none !important;
            padding: 20px !important;
            margin: 0 auto !important;
            page-break-after: avoid !important;
            page-break-before: avoid !important;
            page-break-inside: avoid !important;
          }
          .print-hide {
            display: none !important;
          }
        }
      `}</style>

      <div className="crt-overlay pointer-events-none fixed inset-0 z-20 opacity-50" />

      <div
        ref={cursorDotRef}
        className="pointer-events-none fixed top-0 left-0 z-50 hidden lg:block -ml-1 -mt-1 w-2 h-2 rounded-full bg-[#E71D36] shadow-neon transition-transform duration-75"
      />
      <div
        ref={cursorRingRef}
        className="pointer-events-none fixed top-0 left-0 z-50 hidden lg:block -ml-6 -mt-6 w-12 h-12 rounded-full border border-[#E71D36]/50 bg-[#E71D36]/5 backdrop-blur-[1px] transition-transform duration-200 ease-out"
      />

      <div className="fixed inset-0 z-0">
        <Canvas
          camera={{
            position: [0, 1.5, 11],
            fov: 50,
            near: 0.1,
            far: 300,
          }}
          dpr={
    typeof window !== 'undefined' && window.innerWidth < 768
      ? [0.6, 0.8]
      : [0.75, 1]
  }
  gl={{
    antialias: false,
    powerPreference: 'low-power',
    alpha: true,
    stencil: false,
    depth: true,
  }}
  frameloop="always"
>
          <Suspense fallback={null}>
            <UpsideDownWorld />
          </Suspense>
        </Canvas>
      </div>

      <ClassifiedHUD
        onOpenRulebook={() => setRulebookOpen(true)}
        onJumpToSection={handleJumpToSection}
        onAuthSuccess={handleAuthSuccess}
        onOpenAdminLogs={() => setAdminLogsOpen(true)}
      />

      <main className="relative z-10">
        <section
          id="scene-01"
          className="min-h-screen flex flex-col justify-between px-6 sm:px-14 pt-28 pb-20"
        >
          <div className="max-w-7xl mx-auto w-full my-auto">
            <center>
              <div className="inline-flex items-center gap-2 px-3 py-1 border border-[#E71D36]/60 bg-[#050508]/75 backdrop-blur-md font-mono text-[11px] tracking-[0.28em] text-[#E71D36] mb-6">
                <Radio className="w-3.5 h-3.5 animate-ping" />
                <span>{SYMPOSIUM_CONFIG.code} STATE-LEVEL SYMPOSIUM </span>
              </div>
            </center>

            <div>
              <div>
                <h1 className="stranger-title text-5xl sm:text-6xl lg:text-6xl font-black leading-[0.92] tracking-tight neon-flicker text-center">
                  IDEAS FROM THE OTHER SIDE
                </h1>

                <p className="max-w-xl mx-auto mt-6 font-sans text-base sm:text-xl text-[#EBE6DC]/90 leading-relaxed bg-[#050508]/65 backdrop-blur-sm p-4 border-l-2 border-[#E71D36] text-center whitespace-pre-line">
                  {SYMPOSIUM_CONFIG.heroSubtext}
                </p>

                <div className="mt-8 flex justify-center items-center">
                  <button
                    onClick={() => handleJumpToSection('scene-06')}
                    onMouseEnter={() => soundEngine.playHoverPulse()}
                    className="px-5 sm:px-7 py-4 bg-[#E71D36] hover:bg-[#ff223d] text-white font-mono text-xs sm:text-sm font-bold tracking-[0.25em] uppercase shadow-neon flex items-center gap-3 transition-all duration-300"
                  >
                    <span>OBTAIN LAB CLEARANCE PASS</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <center>
                <button
                  onClick={() => handleJumpToSection('scene-04')}
                  onMouseEnter={() => soundEngine.playHoverPulse()}
                  className="px-6 py-4 border border-white/25 bg-[#050508]/80 hover:border-[#00F0FF] text-[#EBE6DC] font-mono text-xs sm:text-sm tracking-[0.2em] uppercase transition-all"
                >
                  EXPLORE CASE FILES (09)
                </button>
              </center>
            </div>
          </div>

          <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-white/10 font-mono text-xs tracking-[0.25em] text-[#8A8D93]">
            <div className="flex items-center gap-3">
              <span className="inline-block w-2 h-2 rounded-full bg-[#E71D36] animate-ping" />
              <span className="text-[#EBE6DC]">SCROLL TO BREACH THE GATE</span>
            </div>
            <div>
              {SYMPOSIUM_CONFIG.dates}{SYMPOSIUM_CONFIG.deptName} {SYMPOSIUM_CONFIG.collegeName}
            </div>
          </div>
        </section>

        <section
          id="scene-02"
          className="min-h-screen flex items-center px-6 sm:px-14 py-28"
        >
          <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 bg-[#050508]/80 border border-white/15 p-8 sm:p-12 backdrop-blur-xl shadow-2xl">
              <div className="font-mono text-xs tracking-[0.25em] text-[#00F0FF]" />

              <h2 className="stranger-title-solid text-3xl sm:text-6xl font-black leading-none">
                {SYMPOSIUM_CONFIG.manifesto.headline}
              </h2>

              <div className="space-y-4 text-[#EBE6DC]/85 font-sans text-base sm:text-lg leading-relaxed">
                {SYMPOSIUM_CONFIG.manifesto.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between font-mono text-xs text-[#8A8D93]">
                <span>STATUS: DIMENSIONAL RIFT STABILIZED</span>
                <span className="text-[#E71D36]">SIGNAL STRENGTH: 99.4%</span>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {SYMPOSIUM_CONFIG.manifesto.stats.map((st, idx) => (
                <div
                  key={idx}
                  className="p-6 bg-[#12161F]/85 border border-[#E71D36]/40 backdrop-blur-md hover:border-[#E71D36] transition-all"
                >
                  <div className="font-mono text-[10px] tracking-[0.25em] text-[#8A8D93]">
                    TELEMETRY 0{idx + 1}
                  </div>
                  <div className="font-display text-3xl sm:text-4xl font-black text-[#EBE6DC] mt-2">
                    {st.value}
                  </div>
                  <div className="font-mono text-xs text-[#E71D36] mt-1 tracking-wider">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="scene-03"
          className="min-h-screen flex flex-col justify-center px-6 sm:px-14 py-28"
        >
          <div className="max-w-7xl mx-auto w-full">
            <div className="max-w-2xl mb-14">
              <span className="font-mono text-xs tracking-[0.3em] text-[#E71D36]">
                FOUR DIMENSIONAL SECTORS
              </span>
              <h2 className="stranger-title-solid text-4xl sm:text-6xl font-black mt-2">
               THE RIFT.
              </h2>
             
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {SYMPOSIUM_CONFIG.tracks.map((track, idx) => (
                <div
                  key={track.id}
                  onMouseEnter={() => soundEngine.playHoverPulse()}
                  className={`p-8 bg-[#050508]/80 border border-white/15 hover:border-[#E71D36] backdrop-blur-lg transition-all ${
                    idx % 2 === 1 ? 'md:translate-y-12' : ''
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs text-[#00F0FF] mb-3">
                    <span>{track.code}</span>
                   
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#EBE6DC] mb-3">
                    {track.name}
                  </h3>
                  <p className="font-sans text-sm sm:text-base text-[#8A8D93] leading-relaxed">
                    {track.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="scene-04"
          className="min-h-screen flex flex-col justify-center px-6 sm:px-14 py-28"
        >
          <div className="max-w-7xl mx-auto w-full">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
              <div>
                <span className="font-mono text-xs tracking-[0.3em] text-[#E71D36]">
                  HAWKINS LAB CASE FILES
                </span>
                <h2 className="stranger-title-solid text-4xl sm:text-6xl font-black mt-2">
                  CLASSIFIED EVENTS.
                </h2>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                {(['ALL', 'FLAGSHIP', 'TECHNICAL', 'NON-TECHNICAL'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-4 py-2 border tracking-widest transition-all ${
                      filterCategory === cat
                        ? 'border-[#E71D36] bg-[#E71D36] text-white shadow-neon'
                        : 'border-white/20 bg-[#050508]/80 text-[#8A8D93] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((ev) => (
                <article
                  key={ev.id}
                  onMouseEnter={() => {
                    scrollState.hoveredEventId = ev.id;
                    soundEngine.playHoverPulse();
                  }}
                  onMouseLeave={() => {
                    scrollState.hoveredEventId = null;
                  }}
                  className="group relative flex flex-col justify-between p-7 bg-[#070910]/85 border border-white/15 hover:border-[#E71D36] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-neon"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-widest">
                      <span className="text-[#E71D36]">{ev.caseCode}</span>
                      <span
                        className={`px-2 py-0.5 text-[10px] border ${
                          ev.category === 'TECHNICAL'
                            ? 'border-[#00F0FF]/50 text-[#00F0FF]'
                            : 'border-[#E71D36]/50 text-[#E71D36]'
                        }`}
                      >
                        {ev.category}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-black text-[#EBE6DC] mt-3 group-hover:text-[#E71D36] transition-colors">
                      {ev.title}
                    </h3>
                    <div className="font-mono text-xs text-[#8A8D93] mt-0.5">{ev.codename}</div>

                    <p className="font-sans text-sm text-[#EBE6DC]/80 mt-4 leading-relaxed">
                      {ev.shortDesc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between font-mono text-xs text-[#8A8D93]">
                      <span>{ev.timing}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedEvent(ev)}
                        className="flex-1 py-2.5 bg-[#12161F] group-hover:bg-[#E71D36] text-[#EBE6DC] group-hover:text-white font-mono text-xs tracking-widest uppercase transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>OPEN DOSSIER</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="scene-05"
          className="min-h-[165vh] flex flex-col justify-between px-6 sm:px-14 py-28"
        >
          <div className="max-w-7xl mx-auto w-full">
            <div className="max-w-xl bg-[#050508]/85 border border-[#E71D36]/50 p-6 sm:p-8 backdrop-blur-md">
              <span className="font-mono text-xs tracking-[0.3em] text-[#00F0FF]">
               BICYCLE PATROL
              </span>
              <h2 className="stranger-title-solid text-3xl sm:text-5xl font-black mt-2">
                CHRONO TIMELINE.
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#8A8D93] mt-2">
                Scroll to pedal the 3D vintage cruiser bicycle down Mirkwood Road. Its volumetric headlight beam illuminates each chronological checkpoint of the AF2K27 schedule in 3D space.
              </p>
            </div>

            <div className="mt-16 space-y-12 max-w-5xl mx-auto">
              {SYMPOSIUM_CONFIG.timeline.map((item, index) => (
                <div
                  key={item.id}
                  className={`flex flex-col ${
                    index % 2 === 0 ? 'md:items-start' : 'md:items-end'
                  }`}
                >
                  <div className="w-full md:w-[440px] p-6 bg-[#050508]/85 border-l-4 border-[#E71D36] border-t border-r border-b border-white/10 backdrop-blur-md hover:border-[#00F0FF] transition-all">
                    <div className="flex items-center justify-between font-mono text-xs text-[#E71D36]">
                      <span>{item.code}</span>
                      <span className="px-2 py-0.5 bg-[#E71D36]/20 text-[#EBE6DC] font-bold">
                        {item.time}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#EBE6DC] mt-2">
                      {item.title}
                    </h3>
                    <div className="font-mono text-xs text-[#00F0FF] mt-0.5">
                      SECTOR: {item.location}
                    </div>
                    <p className="font-sans text-sm text-[#8A8D93] mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="scene-06"
          className="min-h-screen flex items-center px-6 sm:px-14 py-28"
        >
          <div
            id="register-pass"
            className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          >
            <div className="lg:col-span-7 bg-[#070910]/90 border-2 border-[#E71D36] p-8 sm:p-10 backdrop-blur-xl shadow-neon">
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.25em] text-[#E71D36]" />

              <h2 className="stranger-title-solid text-3xl sm:text-5xl font-black mt-2">
                SECURITY CLEARANCE PASS.
              </h2>

              <div className="mt-5 p-3.5 bg-black/60 border border-[#00F0FF]/40 font-mono text-xs space-y-2">
                <div className="text-[#00F0FF] font-bold flex items-center gap-2">
                  <Search className="w-3.5 h-3.5" />
                  <span>OPERATIVE LOOKUP BY ID</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={referralIdInput}
                    onChange={(e) => setReferralIdInput(e.target.value)}
                    placeholder="Paste Code"
                    className="flex-1 px-3 py-2 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#00F0FF] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleLookupReferralId}
                    className="px-4 py-2 bg-[#00F0FF] text-black font-bold uppercase tracking-wider hover:bg-[#5cf5ff] transition-all"
                  >
                    PRINT EXISTING
                  </button>
                </div>
                {lookupMessage && (
                  <div className="text-[11px] text-[#EBE6DC] pt-1">{lookupMessage}</div>
                )}
              </div>

              <form onSubmit={handleGeneratePass} className="mt-6 space-y-5 font-mono text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[#8A8D93]">FULL INSTITUTION *</label>
                      <span
                        className={`text-[10px] ${
                          collegeCharCount >= 15 ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {collegeCharCount}/15 MIN
                      </span>
                    </div>
                    <input
                      type="text"
                      required
                      minLength={15}
                      maxLength={120}
                      value={operativeCollege}
                      onBlur={() => setCollegeTouched(true)}
                      onChange={e => setOperativeCollege(e.target.value)}
                      placeholder="Bishop Heber College"
                      className={`w-full px-3.5 py-3 bg-[#12161F] border text-[#EBE6DC] focus:outline-none ${
                        collegeLiveError
                          ? 'border-[#E71D36] focus:border-[#E71D36]'
                          : 'border-white/20 focus:border-[#E71D36]'
                      }`}
                    />
                    {collegeLiveError ? (
                      <p className="mt-1 text-[10px] text-[#ff8090] leading-tight">
                        {collegeLiveError}
                      </p>
                    ) : (
                      <p className="mt-1 text-[10px] text-[#8A8D93] leading-tight">
                        Enter complete official name (no short forms like SJC, JMC, NIT).
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[#8A8D93] mb-1">DEPARTMENT *</label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      onBlur={() => setDepartmentTouched(true)}
                      aria-describedby="department-hint"
                      aria-invalid={departmentTouched && Boolean(departmentError)}
                      maxLength={80}
                      value={operativeDepartment}
                      onChange={e => setOperativeDepartment(e.target.value)}
                      placeholder="e.g. Data Science"
                      className="w-full px-3.5 py-3 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#E71D36] focus:outline-none"
                    />
                    <p id="department-hint" className={departmentTouched && departmentError ? 'text-[#ff8090]' : 'text-[#8A8D93]'}>
                      {departmentTouched && departmentError ? departmentError : 'Full department name (5 to 80 characters).'}
                    </p>
                  </div>
                </div>

                <div className="border border-white/15 bg-black/40 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[#00F0FF] font-bold tracking-widest">SQUAD ROSTER</div>
                      <p className="text-[10px] text-[#8A8D93] mt-1">Add each person once. Assign the same person to both events when required.</p>
                    </div>
                    <span className="text-[#00F0FF]">{participants.length} ADDED</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      maxLength={100} autoComplete="name" value={memberName}
                      onChange={e => setMemberName(e.target.value)}
                      placeholder="FULL NAME *"
                      className="px-3 py-2.5 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#00F0FF] outline-none"
                    />
                    <div>
                      <input
                        type="email"
                        value={memberEmail}
                        onBlur={() => setMemberEmailTouched(true)}
                        onChange={e => setMemberEmail(e.target.value)}
                        placeholder="EMAIL ADDRESS *"
                        className={`w-full px-3 py-2.5 bg-[#12161F] border text-[#EBE6DC] outline-none ${
                          memberEmailLiveError
                            ? 'border-[#E71D36] focus:border-[#E71D36]'
                            : 'border-white/20 focus:border-[#00F0FF]'
                        }`}
                      />
                      {memberEmailLiveError && (
                        <p className="mt-1 text-[10px] text-[#ff8090] leading-tight">
                          {memberEmailLiveError}
                        </p>
                      )}
                    </div>
                    <input
                      value={memberPhone}
                      onChange={e => setMemberPhone(e.target.value)}
                      type="tel" autoComplete="tel" placeholder="PHONE *"
                      className="px-3 py-2.5 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#00F0FF] outline-none"
                    />
                    <select
                      value={memberYear}
                      onChange={e => setMemberYear(e.target.value)}
                      className="px-3 py-2.5 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#00F0FF] outline-none"
                    >
                      <option value="UG I">UG I</option>
                      <option value="UG II">UG II</option>
                      <option value="UG III">UG III</option>
                      <option value="UG IV">UG IV</option>
                      <option value="PG I">PG I</option>
                      <option value="PG II">PG II</option>
                    </select>
                    <select
  value={memberFoodPreference}
  onChange={e => setMemberFoodPreference(e.target.value as 'VEG' | 'NON_VEG')}
  aria-label="Food token preference"
  className="px-3 py-2.5 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#00F0FF] outline-none"
>
  <option value="VEG">🥬 VEG TOKEN</option>
  <option value="NON_VEG">🍗 NON-VEG TOKEN</option>
</select>
                    
                  </div>
                  <button
                    type="button"
                    onClick={handleAddParticipant}
                    className="px-4 py-2 border border-[#00F0FF]/70 text-[#00F0FF] hover:bg-[#00F0FF]/10 font-bold tracking-wider"
                  >
                    + ADD PARTICIPANT
                  </button>
                  
                  
                  {participants.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {participants.map((person, index) => (
                        <div key={person.id} className="flex items-center justify-between gap-3 p-2 bg-[#12161F] border border-white/10">
                          <div className="min-w-0">
                            <div className="text-[#EBE6DC] font-bold">{index + 1}. {person.full_name}</div>
                            <div className="text-[10px] text-[#8A8D93] truncate">
  {person.email} · {person.academic_year} ·{' '}
  <span className="text-[#EBE6DC]">
    {person.food_preference === 'NON_VEG' ? '🍗 NON-VEG' : '🥬 VEG'}
  </span>
</div>
                            
                          </div>
                          <button type="button" onClick={() => handleRemoveParticipant(person.id)} className="text-[#ff8090] hover:text-white px-2 py-1">REMOVE</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[#8A8D93] mb-2">SELECT DOSSIERS</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-2 bg-black/40 border border-white/10">
                    {SYMPOSIUM_CONFIG.events.map(ev => {
                      const rule = getEventRule(ev.id);
                      const isSelected = selectedEvents.includes(ev.title);
                      return (
                       <button
  key={ev.id}
  type="button"
  disabled={!rule}
  onClick={() => handleEventToggle(ev.title, ev.id)}
  className={`p-2.5 text-left border transition-all flex items-center justify-between gap-2 disabled:opacity-40 ${
    isSelected
      ? 'bg-[#E71D36]/30 border-[#E71D36] text-white font-bold'
      : 'bg-[#12161F] border-white/10 text-[#8A8D93] hover:border-[#00F0FF]'
  }`}
>
  <span className="truncate">{ev.title}</span>
  <span className="text-[10px] uppercase px-1.5 py-0.5 bg-black/60 border border-white/10 text-[#00F0FF] shrink-0">
    {ev.category}
  </span>
</button>
                      );
                    })}
                  </div>
                  {!eventRules.length && <p className="text-[10px] text-amber-300 mt-2">Loading event rules from Supabase…</p>}
                </div>

                {selectedEvents.map(title => {
                  const event = SYMPOSIUM_CONFIG.events.find(item => item.title === title);
                  if (!event) return null;
                  const rule = getEventRule(event.id);
                  const rosterIds = eventRosterIds[event.id] ?? [];
                  return (
                    <div key={event.id} className="p-3 border border-[#00F0FF]/40 bg-black/40 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#00F0FF] font-bold">{event.title}</span>
                        <span className="text-[10px] text-[#8A8D93]">REQUIRED: {rule?.min_team_size}–{rule?.max_team_size} · ASSIGNED: {rosterIds.length}</span>
                      </div>
                      {participants.length === 0 ? <p className="text-[#ff9aa6]">Add participants above, then assign them to this event.</p> : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {participants.map(person => (
                            <label key={person.id} className="flex items-center gap-2 p-2 bg-[#12161F] border border-white/10 cursor-pointer">
                              <input type="checkbox" checked={rosterIds.includes(person.id)} onChange={() => handleRosterToggle(event.id, person.id)} />
                              <span className="min-w-0">
                                <span className="block text-[#EBE6DC]">{person.full_name}</span>
                                <span className="block text-[9px] text-[#8A8D93] truncate">{person.email}</span>
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#8A8D93] mb-1">PAYMENT METHOD *</label>
                    <select
                      value={paymentMode}
                      onChange={e => setPaymentMode(e.target.value as 'online' | 'onspot')}
                      className="w-full px-3.5 py-3 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#E71D36] focus:outline-none"
                    >
                      <option value="online">Online Payment </option>
                      <option value="onspot">On-Spot Payment </option>
                    </select>
                  </div>
                  <div className="p-3 border border-[#00F0FF]/30 bg-black/50 flex flex-col justify-center">
                    <span className="text-[10px] text-[#8A8D93]">UNIQUE PARTICIPANTS * ESTIMATED FEE</span>
                    <span className="text-lg text-[#00F0FF] font-bold">
                      {participantFee === null ? (feeLoadFailed ? 'Fee unavailable' : 'Loading fee...') : `${rosterCount} x INR ${participantFee} = INR ${quotedAmount}`}
                    </span>
                    {feeLoadFailed && (
                      <button type="button" className="text-left text-[#00F0FF] underline"
                        onClick={() => setFeeRequest(count => count + 1)}>Retry fee lookup</button>
                    )}
                    <span className="text-[9px] text-[#8A8D93]">Shared members are charged only once. Online payments remain PENDING until verified.</span>
                  </div>
                </div>

                {paymentMode === 'online' && !pendingId && (
                  quotedAmount ? paymentFields : <p>{feeLoadFailed
                    ? 'Could not load the registration fee. Use Retry fee lookup before paying.'
                    : 'Choose the event roster and wait for the fee before paying.'}</p>
                )}
                <div className="pt-3 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={Boolean(pendingId) || (paymentMode === 'online' && !quotedAmount) || isPrinting || isSubmitting || authLoading || roleLoading}
                    className="px-7 py-4 bg-[#E71D36] hover:bg-[#ff223d] text-white font-bold tracking-[0.2em] uppercase shadow-neon flex items-center gap-2 transition-all disabled:opacity-50"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{isSubmitting ? 'SAVING REGISTRATION…' : (paymentMode === 'online' ? 'SUBMIT ENTRY AND PAYMENT PROOF' : 'SUBMIT & PRINT THERMAL PASS')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRulebookOpen(true)}
                    className="px-5 py-4 border border-white/20 hover:border-[#00F0FF] text-[#EBE6DC] tracking-widest uppercase"
                  >
                    VIEW RULEBOOK
                  </button>
                </div>
              </form>
            </div>

            <div id="print-wrapper" className="lg:col-span-5 perspective-[1200px]">            
              {currentPass && <WhatsAppCommunityCard />}
              {pendingId && currentPass && (
                <section aria-live="polite" className="mb-4 space-y-3 border border-amber-400/50 p-5 bg-black/70">
                  <h3 className="text-amber-300">Entry held / {currentPass.passCode}</h3>
                  <p>{currentPass.selectedEvents.join(' / ')}</p>
                  {currentPass.proofSubmitted ? (
                    <p>Payment pending manual verification. We saved your event entry and payment proof. You can leave now and check back with this code. Your pass will be available here after confirmation. Please pay only once.</p>
                  ) : (
                    <form onSubmit={submitProof} key={pendingId} className="space-y-3">
                      <p>Your entry is saved. Keep your code to return later. If you have already paid, submit your existing payment details.</p>
                      {paymentFields}
                      <button disabled={savingProof} className="bg-[#00F0FF] text-black px-4 py-2">
                        {savingProof ? 'Saving proof...' : 'Submit payment proof'}
                      </button>
                    </form>
                  )}
                </section>
              )}
              <div
                ref={printerChassisRef}
                className="relative bg-gradient-to-b from-[#1c2230] to-[#0b0e14] border-2 border-[#00F0FF] p-6 shadow-2xl rounded-t-lg transition-transform"
                style={{ transformStyle: 'preserve-3d', transform: 'rotateX(8deg) rotateY(-4deg)' }}
              >
                <div className="flex items-center justify-between border-b-2 border-[#00F0FF]/40 pb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${isPrinting ? 'bg-[#E71D36] animate-ping' : 'bg-emerald-500'}`} />
                    <span className="font-mono text-xs text-[#00F0FF] font-bold tracking-widest">
                      HAWKINS LAB THERMAL
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#8A8D93] bg-black/60 px-2 py-0.5 border border-white/10">
                    STATUS: {isPrinting ? 'PRINTING...' : 'ONLINE'}
                  </span>
                </div>

                <div className="relative mt-4 mb-2 h-6 bg-black rounded-inner border-t-2 border-b-2 border-gray-800 flex items-center justify-center overflow-hidden shadow-inner">
                  <div className="w-full h-1 bg-red-950/80 animate-pulse" />
                  <span className="absolute font-mono text-[8px] text-[#8A8D93] tracking-widest uppercase">
                    ▼ THERMAL EMISSION SLOT ▼
                  </span>
                </div>

                <div className="min-h-[380px] flex flex-col justify-start items-center overflow-visible pt-1">
                  {paperEjected && currentPass && (currentPass.paymentMode === 'onspot' || currentPass.paymentStatus === 'PAID') ? (
                    <div
                      id="single-page-badge-print"
                      ref={receiptPaperRef}
                      className="w-full bg-[#FAFAFA] text-black p-6 font-mono shadow-2xl relative border-t-4 border-dashed border-gray-400"
                      style={{
                        backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #f4f4f6 100%)',
                      }}
                    >
                                        
                      <div className="text-center border-b border-black/30 pb-3">
                        <div className="text-xs font-bold tracking-widest uppercase">
                          HAWKINS NATIONAL LAB
                        </div>
                        <div className="text-[10px] text-gray-600">
                          AF2K27 REGISTRATION PASS
                        </div>
                        <div className="text-xs font-bold text-[#E71D36] mt-1">
                          {currentPass.passCode}
                        </div>
                      </div>

                      <div className="my-4 space-y-2 text-xs">
                        <div>
                          <div className="text-[9px] text-gray-500 uppercase">OPERATIVE NAME</div>
                          <div className="font-bold text-sm text-black uppercase">
                            {currentPass.name}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <div className="text-[9px] text-gray-500 uppercase">COLLEGE</div>
                            <div className="font-bold truncate text-[11px]">{currentPass.college}</div>
                          </div>
                          <div>
                            <div className="text-[9px] text-gray-500 uppercase">DEPARTMENT</div>
                            <div className="font-bold text-[11px]">{currentPass.department}</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <div className="text-[9px] text-gray-500 uppercase">ACADEMIC YEAR</div>
                            <div className="font-bold">{currentPass.year}</div>
                          </div>
                          <div>
                            <div className="text-[9px] text-gray-500 uppercase">SQUAD TYPE</div>
                            <div className="font-bold uppercase">{currentPass.regType}</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <div className="text-[9px] text-gray-500 uppercase">UNIQUE PARTICIPANTS</div>
                            <div className="font-bold">{currentPass.participantCount}</div>
                          </div>
                          <div>
                            <div className="text-[9px] text-gray-500 uppercase">REGISTRATION FEE</div>
                            <div className="font-bold">₹{currentPass.amount}</div>
                          </div>
                        </div>

                        <div>
                          <div className="text-[9px] text-gray-500 uppercase">CASE FILES (EVENTS)</div>
                          <div className="font-bold text-[11px]">
                            {currentPass.selectedEvents.join(' | ')}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-dashed border-gray-300 flex items-center justify-between">
                          <span className="text-[10px] text-gray-500">PAYMENT STATUS:</span>
                          <span className={`text-xs font-bold ${currentPass.paymentStatus === 'PAID' ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {currentPass.paymentStatus}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-black/20 text-center flex flex-col items-center">
                        <QrCode className="w-12 h-12 text-black" />
                        <span className="text-[8px] text-gray-500 tracking-widest mt-1">
                          REGISTRATION RECEIPT
                        </span>
                      </div>

                      <div className="mt-4 pt-3 border-t border-black/20 flex flex-wrap gap-2 print-hide">
                        {!paperTorn ? (
                          <button
                            type="button"
                            onClick={handleTearOffReceipt}
                            className="flex-1 py-2 bg-[#E71D36] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-red-700 transition-all shadow-md"
                          >
                            <Scissors className="w-3.5 h-3.5" />
                            <span>TEAR OFF RECEIPT</span>
                          </button>
                        ) : (
                          <div className="flex-1 text-center py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                            ✓ RECEIPT TORN & CLEARANCE ISSUED
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={handleDownloadReceiptAsPNG}
                          className="py-2 px-4 bg-[#00F0FF] text-black text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#5cf5ff] transition-all shadow-md"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>DOWNLOAD PASS</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="my-auto text-center font-mono text-xs text-[#8A8D93] space-y-2 p-6 border-2 border-dashed border-white/10">
                      <Printer className="w-8 h-8 text-[#00F0FF] mx-auto animate-bounce" />
                      <div>AWAITING THERMAL EMISSION</div>
                      <div className="text-[10px] text-gray-500">
                        Fill form to print pass.
                      </div>
                    </div>
                  )}
                  
                </div>
                
              </div>
              
            </div>
                  
            
          </div>
        </section>

        <section
          id="scene-07"
          className="min-h-screen flex flex-col justify-between px-6 sm:px-14 pt-28 pb-20"
        >
          <div className="max-w-7xl mx-auto w-full my-auto text-center">
            <span className="font-mono text-xs tracking-[0.35em] text-[#E71D36]">
              THE MIND FLAYER NEXUS
            </span>
            <h2 className="stranger-title text-4xl sm:text-7xl lg:text-8xl font-black mt-4 neon-flicker">
              THE NEXT DIMENSION
              <br />
              STARTS HERE.
            </h2>
            <p className="max-w-xl mx-auto font-sans text-base sm:text-lg text-[#8A8D93] mt-4">
              Look up at the crimson storm one final time. Join 200+ innovators at {SYMPOSIUM_CONFIG.title} on {SYMPOSIUM_CONFIG.dates}.
            </p>
          </div>

          <footer className="max-w-7xl mx-auto w-full bg-[#050508]/90 border border-white/15 p-8 sm:p-12 backdrop-blur-xl mt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 font-mono text-xs">
              <div className="space-y-2">
                <div className="text-[#E71D36] font-bold tracking-widest">
                  01. HAWKINS SECTOR VENUE
                </div>
                <div className="text-[#EBE6DC] font-bold">{SYMPOSIUM_CONFIG.deptName}</div>
                <div className="text-[#8A8D93] text-xs">{SYMPOSIUM_CONFIG.collegeName}</div>

                <p className="text-[#8A8D93] leading-relaxed">
                  {SYMPOSIUM_CONFIG.venueName}
                  <br />
                  {SYMPOSIUM_CONFIG.address}
                </p>
                <div className="text-[#00F0FF] pt-1">{SYMPOSIUM_CONFIG.dates}</div>
              </div>

              <div className="space-y-2">
                <div className="text-[#E71D36] font-bold tracking-widest">
                  02. LAB DIRECTORS (FACULTY)
                </div>
                {SYMPOSIUM_CONFIG.contacts.facultyConveners.map((fac, i) => (
                  <div key={i} className="pt-1">
                    <div className="text-[#EBE6DC] font-bold">{fac.name}</div>
                    <div className="text-[#8A8D93] text-[11px]">{fac.role}</div>
                    {fac.secondaryRole && (
                      <div className="text-[#8A8D93] text-[11px]">{fac.secondaryRole}</div>
                    )}
                    <div className="text-[#8A8D93] text-[11px]">{fac.dept}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-[#E71D36] font-bold tracking-widest">
                  03. FIELD COMMANDERS (STUDENTS)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {SYMPOSIUM_CONFIG.contacts.studentSecretaries.map((st, i) => (
                    <div key={i} className="pt-1 min-w-0">
                      <div className="text-[#EBE6DC] font-bold truncate">{st.name}</div>
                      <div className="text-[#8A8D93] text-[11px] leading-tight">{st.role}</div>
                      <a
                        href={`tel:${st.phone}`}
                        className="text-[#00F0FF] hover:underline block text-[11px] mt-0.5"
                      >
                        {st.phone}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[#E71D36] font-bold tracking-widest">
                  04. RADIO FREQUENCIES
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  {SYMPOSIUM_CONFIG.contacts.socials.map((soc, i) => (
                    <a
                      key={i}
                      href={soc.href}
                      target={soc.href.startsWith('http') ? '_blank' : undefined}
                      rel={soc.href.startsWith('http') ? 'noreferrer' : undefined}
                      className="text-[#EBE6DC] hover:text-[#E71D36] flex items-center justify-between gap-2 border-b border-white/10 pb-1.5"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        {getSocialIcon(soc.href)}
                        <span className="truncate">{soc.label}</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-[#8A8D93]">
              <span>© 2027 AF2K27 SYMPOSIUM  ALL DIMENSIONAL RIGHTS RESERVED.</span>
              <button
                onClick={() => handleJumpToSection('scene-01')}
                className="text-[#E71D36] hover:text-white uppercase tracking-widest"
              >
                RETURN TO THE SURFACE [↑]
              </button>
            </div>
          </footer>
        </section>
      </main>

      <EventCaseFileModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onSelectRegister={handleSelectRegisterForEvent}
      />
      <RulebookModal open={rulebookOpen} onClose={() => setRulebookOpen(false)} />
      {registrationPopupOpen && currentPass && (
  <div className="print-hide fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
    <div className="relative w-full max-w-md bg-[#0D1522] border-2 border-[#00F0FF]/70 rounded-xl p-6 text-center shadow-2xl space-y-4">
      <button
        type="button"
        onClick={() => setRegistrationPopupOpen(false)}
        aria-label="Close popup"
        className="absolute top-3 right-3 text-[#9AA5B4] hover:text-white text-xl leading-none px-2"
      >
        ×
      </button>

      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#25D366]/15 border border-[#25D366]/50 text-[#25D366] text-2xl mx-auto">
        ✓
      </div>

      <div className="space-y-1">
        <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#00F0FF] font-bold">
          {currentPass.paymentStatus === 'PAID'
            ? 'CLEARANCE CONFIRMED'
            : 'REGISTRATION SAVED'}
        </div>
        <h3 className="font-display text-lg font-black text-[#EEF2F7]">
          {currentPass.passCode}
        </h3>
      </div>

      <p className="font-mono text-xs text-[#EEF2F7] leading-relaxed bg-[#0A101A] border border-white/10 rounded-lg p-3">
        {currentPass.paymentStatus === 'PENDING'
          ? 'Your registration is saved and marked for manual verification. Until it is verified, your status will remain PENDING. You can check your registration details in your email (please also check your Spam folder).'
          : `Your registration is saved successfully (${currentPass.paymentStatus}). You can check your registration details in your email (please also check your Spam folder).`}
      </p>

      <div className="text-left font-mono text-[11px] text-[#9AA5B4] space-y-1 px-1">
        <div>
          <span className="text-[#EEF2F7]">Events:</span>{' '}
          {currentPass.selectedEvents.join(', ')}
        </div>
        <div>
          <span className="text-[#EEF2F7]">Status:</span>{' '}
          <span className="text-amber-300 font-bold">{currentPass.paymentStatus}</span>
        </div>
      </div>

      <a
        href="https://chat.whatsapp.com/BYhTYmtmDfk1u67LcVGKan"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-[#050508] font-mono text-xs font-bold tracking-wider rounded-lg transition-colors"
      >
        JOIN ANALYTIXFEST 2K27 WHATSAPP →
      </a>

      <button
        type="button"
        onClick={() => setRegistrationPopupOpen(false)}
        className="w-full py-2 border border-white/20 text-[#EEF2F7] hover:border-[#00F0FF] font-mono text-xs uppercase tracking-widest rounded-lg transition-colors"
      >
        OK, GOT IT
      </button>
    </div>
  </div>
)}
      
      {role === 'ADMIN' && (
        <AdminLogsModal
          open={adminLogsOpen}
          onClose={() => setAdminLogsOpen(false)}
        />
      )}
      {role === 'ADMIN' && (
        <>
          <AdminLogsModal
            open={adminLogsOpen}
            onClose={() => setAdminLogsOpen(false)}
          />
          <button
            type="button"
            onClick={() => setDeskConsoleOpen(true)}
            className="fixed bottom-16 left-5 z-[80] px-4 py-2 border border-emerald-400/60 bg-[#0A101A]/90 text-emerald-300 font-mono text-[10px] font-bold tracking-widest uppercase hover:bg-emerald-400 hover:text-black transition-colors print-hide"
          >
            ON-SPOT & SHEETS DESK
          </button>
          <AdminDeskConsoleModal
            open={deskConsoleOpen}
            onClose={() => setDeskConsoleOpen(false)}
          />
        </>
      )}
      {(role === 'ADMIN' || (role as string) === 'EVENT_HEAD') && (
        <>
          <button
            type="button"
            onClick={() => setEvalDashboardOpen(true)}
            className="fixed bottom-5 left-5 z-[80] px-4 py-2 border border-[#00F0FF]/60 bg-[#0A101A]/90 text-[#00F0FF] font-mono text-[10px] font-bold tracking-widest uppercase hover:bg-[#00F0FF] hover:text-black transition-colors print-hide"
          >
            SCORING DASHBOARD
          </button>
          <EventHeadDashboardModal
            open={evalDashboardOpen}
            onClose={() => setEvalDashboardOpen(false)}
          />
        </>
      )}
      {role === 'PARTICIPANT' && (
        <>
          <button
            type="button"
            onClick={() => setParticipantDashboardOpen(true)}
            className="fixed bottom-5 left-5 z-[80] px-4 py-2 border border-[#00F0FF]/60 bg-[#0A101A]/90 text-[#00F0FF] font-mono text-[10px] font-bold tracking-widest uppercase hover:bg-[#00F0FF] hover:text-black transition-colors print-hide"
          >
            MY DASHBOARD
          </button>
          <ParticipantDashboardModal
            open={participantDashboardOpen}
            onClose={() => setParticipantDashboardOpen(false)}
          />
        </>
      )}
    </div>    
  );
}

export default App;
