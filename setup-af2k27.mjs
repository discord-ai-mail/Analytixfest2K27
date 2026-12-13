// setup-af2k27.mjs
// Run with: node setup-af2k27.mjs
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const PROJECT_DIR = path.resolve(process.cwd(), 'af2k27-symposium-3d');

const files = {
  'package.json': `{
  "name": "af2k27-symposium-upside-down",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@react-three/drei": "^9.105.0",
    "@react-three/fiber": "^8.16.0",
    "@react-three/postprocessing": "^2.16.2",
    "gsap": "^3.12.5",
    "lenis": "^1.1.2",
    "lucide-react": "^0.378.0",
    "postprocessing": "^6.35.3",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.164.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.1",
    "@types/react-dom": "^18.3.0",
    "@types/three": "^0.164.0",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.3",
    "typescript": "^5.4.5",
    "vite": "^5.2.11"
  }
}`,

  'vite.config.ts': `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  }
});
`,

  'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
`,

  'postcss.config.js': `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`,

  'tailwind.config.js': `/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#050508',
        spore: '#12161F',
        ivory: '#EBE6DC',
        ash: '#8A8D93',
        stranger: '#E71D36',
        rift: '#00F0FF',
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        sans: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 25px rgba(231, 29, 54, 0.65), 0 0 60px rgba(231, 29, 54, 0.25)',
        rift: '0 0 25px rgba(0, 240, 255, 0.55)',
      },
    },
  },
  plugins: [],
};
`,

  'index.html': `<!DOCTYPE html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AF2K27  SYMPOSIUM — ENTER THE RIFT</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=JetBrains+Mono:ital,wght@0,400;0,500;0,700;1,400&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body class="bg-[#050508] text-[#EBE6DC] antialiased selection:bg-[#E71D36] selection:text-white overflow-x-hidden">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,

  'src/index.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: dark;
}

html.lenis,
html.lenis body {
  height: auto;
}

.lenis.lenis-smooth {
  scroll-behavior: auto !important;
}

.stranger-title {
  font-family: 'Cinzel', serif;
  text-transform: uppercase;
  letter-spacing: -0.03em;
  color: transparent;
  -webkit-text-stroke: 1.75px #E71D36;
  text-shadow:
    0 0 12px rgba(231, 29, 54, 0.75),
    0 0 32px rgba(231, 29, 54, 0.45),
    0 0 65px rgba(231, 29, 54, 0.25);
}

.stranger-title-solid {
  font-family: 'Cinzel', serif;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  color: #EBE6DC;
  text-shadow:
    0 0 14px rgba(231, 29, 54, 0.85),
    0 0 36px rgba(231, 29, 54, 0.5);
}

.stranger-bar {
  height: 3px;
  background: #E71D36;
  box-shadow: 0 0 12px #E71D36, 0 0 24px #E71D36;
}

.crt-overlay {
  background: linear-gradient(
    rgba(18, 16, 16, 0) 50%,
    rgba(0, 0, 0, 0.32) 50%
  ),
  linear-gradient(
    90deg,
    rgba(255, 0, 0, 0.03),
    rgba(0, 255, 0, 0.01),
    rgba(0, 0, 255, 0.03)
  );
  background-size: 100% 3px, 6px 100%;
}

@keyframes pulseFlicker {
  0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% {
    opacity: 1;
  }
  20%, 24%, 55% {
    opacity: 0.35;
  }
}

.neon-flicker {
  animation: pulseFlicker 6s infinite;
}

::-webkit-scrollbar {
  width: 5px;
}
::-webkit-scrollbar-track {
  background: #050508;
}
::-webkit-scrollbar-thumb {
  background: #E71D36;
}
`,

  'src/store/scrollStore.ts': `export const scrollState = {
  progress: 0,
  velocity: 0,
  activeScene: 1,
  hoveredEventId: null as string | null,
  pointerX: 0,
  pointerY: 0,
  reducedMotion: false,
};
`,

  'src/utils/soundEngine.ts': `class SoundEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;

  public toggleDrone(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.14, now + 2.0);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);
    filter.Q.setValueAtTime(4, now);

    this.lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this.lfo.frequency.setValueAtTime(0.18, now);
    lfoGain.gain.setValueAtTime(110, now);
    this.lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    this.osc1 = this.ctx.createOscillator();
    this.osc2 = this.ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc2.type = 'sawtooth';
    this.osc1.frequency.setValueAtTime(55.0, now);
    this.osc2.frequency.setValueAtTime(55.45, now);

    this.osc1.connect(filter);
    this.osc2.connect(filter);
    filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.osc1.start();
    this.osc2.start();
    this.lfo.start();
    this.isPlaying = true;
  }

  public stop() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    setTimeout(() => {
      try {
        this.osc1?.stop();
        this.osc2?.stop();
        this.lfo?.stop();
      } catch {
        // ignore
      }
      this.isPlaying = false;
    }, 650);
  }

  public playHoverPulse() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playRiftThunder() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  }
}

export const soundEngine = new SoundEngine();
`,

  'src/data/af2k27Data.ts': `export interface SymposiumEvent {
  id: string;
  caseCode: string;
  title: string;
  codename: string;
  category: 'FLAGSHIP' | TECHNICAL' | 'NON-TECHNICAL' ;
  artifactType: 'CRT' | 'D20' | 'WALKIE' | 'CLOCK' | 'CASSETTE' | 'COMPASS';
  timing: string;
  venue: string;
  teamSize: string;
  prizePool: string;
  shortDesc: string;
  fullDescription: string;
  rules: string[];
  coordinators: { name: string; phone: string }[];
  registrationUrl: string;
}

export interface TimelineCheckpoint {
  id: string;
  time: string;
  code: string;
  title: string;
  location: string;
  description: string;
  progressMarker: number;
}

export const SYMPOSIUM_CONFIG = {
  code: 'AF2K27',
  title: 'AF2K27 SYMPOSIUM',
  subtitle: 'STATE LEVEL TECHNICAL & NON-TECHNICAL INTERCOLLEGIATE SYMPOSIUM',
  tagline: 'IDEAS FROM THE OTHER SIDE.',
  heroSubtext:
    'Welcome to AF2K27. Where dimensions collide, minds converge, and the extraordinary emerges from the shadows.',
  dates: 'JA 26 – 27, 2027',
  time: '08:30 AM IST ONWARDS',
  venueName: 'HAWKINS SECTOR 04 MAIN AUDITORIUM & RESEARCH COMPLEX',
  collegeName: 'DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING — AF2K27',
  address: 'National Highway 45, Tech Corridor Campus, Chennai — 600127',
  registrationFee: '₹250 PER OPERATIVE (INCLUDES LAB PASS, KIT & LUNCH)',
  registrationPortalUrl: '#register-pass',
  manifesto: {
    headline: 'WE CREATE SPACE FOR WHAT COMES NEXT.',
    transmissionHeader: 'INTERCEPTED TRANSMISSION HAWKINS LAB ARCHIVE #7409-B',
    paragraphs: [
      'In 1983, a tear in the fabric of reality exposed a shadow dimension pulsing beneath our feet. In 2027, AF2K27 opens that gate deliberately—inviting the boldest engineers, designers, problem-solvers, and storytellers to step across the threshold.',
      'Hosted as a premier national-level technical and non-technical symposium, AF2K27 merges brutalist engineering challenges with high-stakes creative arenas. Every line of code, research paper, and tactical decision inside the Rift pushes the boundary between the known world and the Upside Down.'
    ],
    stats: [
      { label: 'CLASSIFIED EVENTS', value: '08+' },
      { label: 'PRIZE BOUNTY POOL', value: '₹1,50,000' },
      { label: 'EXPECTED OPERATIVES', value: '200+' },
      { label: 'DIMENSIONAL SECTORS', value: '02 TRACKS' },
    ],
  },
  tracks: [
    {
      id: 'track-01',
      code: 'SECTOR 01 MK-ULTRA',
      name: 'ALGORITHMIC & AI SYSTEMS',
      artifact: 'CRT TERMINAL',
      description:
        'High-velocity competitive coding, neural architecture design, and zero-day debugging under simulated blackout conditions.',
    },
    {
      id: 'track-02',
      code: 'SECTOR 02 PROJECT NINA',
      name: 'RESEARCH & SYMPOSIUM PAPERS',
      artifact: 'GRANDFATHER CLOCK',
      description:
        'Present groundbreaking technical architectures in Quantum Computing, Cybersecurity, WebGL Spatial Computing, and Edge AI.',
    },
    {
      id: 'track-03',
      code: 'SECTOR 03 CEREBRO ARRAY',
      name: 'FULL-STACK & UI/UX ENGINEERING',
      artifact: 'WALKIE-TALKIE',
      description:
        'Rapid prototyping of mission-critical interfaces, real-time telemetry dashboards, and resilient distributed systems.',
    },
    {
      id: 'track-04',
      code: 'SECTOR 04 HELLFIRE CLUB',
      name: 'NON-TECH & TACTICAL ARENAS',
      artifact: 'D20 POLYHEDRAL DIE',
      description:
        'Mystery investigation trails, IPL/Tactical auctions, pop-culture trivia, and audio-visual riddle gauntlets.',
    },
  ],
  events: [
    {
      id: 'paper-presentation',
      caseCode: 'PAPER PRESENTATION',
      title: 'THE NINA DOSSIER',
      codename: 'Technical Paper & Research Defense',
      category: 'TECHNICAL',
      artifactType: 'CLOCK',
      timing: '09:45 AM – 12:30 PM',
      venue: 'Lab Sector A — Conference Hall 01',
      teamSize: '1 – 3 Operatives',
      prizePool: '₹25,000',
      shortDesc:
        'Declassify your original research across AI, Cybersecurity, Spatial Web, or Green Cloud before the Hawkins Review Board.',
      fullDescription:
        'Submit and defend an IEEE-formatted research paper addressing next-generation computing challenges. Shortlisted teams present live in our atmospheric briefing room with strict time-rift constraints.',
      rules: [
        'Maximum of 3 authors per paper; IEEE format (max 6 pages in PDF).',
        '8 minutes for presentation followed by 3 minutes of rapid cross-examination by the jury.',
        'Plagiarism above 15% results in immediate dimensional quarantine (disqualification).',
        'Bring your presentation on both USB drive and cloud backup.'
      ],
      coordinators: [
        { name: 'Arjun V.', phone: '+91 98401 22710' },
        { name: 'Divya Krishnan', phone: '+91 98401 22711' },
      ],
      registrationUrl: '#register-pass',
    },
    {
      id: 'coding-debugging',
      caseCode: 'CODING & DEBUGGING',
      title: 'CODE RED: VECNA’S CURSE',
      codename: 'Algorithmic Combat & Blind Debugging',
      category: 'TECHNICAL',
      artifactType: 'CRT',
      timing: '10:00 AM – 12:30 PM',
      venue: 'Cerebro Mainframe Lab — Floor 02',
      teamSize: '1 – 2 Operatives',
      prizePool: '₹30,000',
      shortDesc:
        'Break the curse before the grandfather clock chimes four times. Reverse-engineer corrupted C++, Python, and Rust kernels.',
      fullDescription:
        'A two-round algorithmic survival gauntlet. Round 1 tests rapid bug-hunting inside intentionally sabotaged Hawkins Lab telemetry scripts. Round 2 is a high-stakes competitive programming showdown with dynamic leaderboard blackouts.',
      rules: [
        'Allowed languages: C, C++, Java, Python 3, Rust, and TypeScript.',
        'Round 1 includes a 15-minute "Monitor Blackout" blind-coding sprint.',
        'No external AI assistants, phones, or unauthorized USB devices permitted.',
        'Tie-breakers are decided by execution time and memory footprint.'
      ],
      coordinators: [
        { name: 'Karthik S.', phone: '+91 98401 22712' },
        { name: 'Rohan Mehta', phone: '+91 98401 22713' },
      ],
      registrationUrl: '#register-pass',
    },
    {
      id: 'web-ui-design',
      caseCode: 'WEB & SPATIAL UI',
      title: 'CEREBRO SIGNAL',
      codename: 'Frontend Architecture & Creative Coding',
      category: 'TECHNICAL',
      artifactType: 'WALKIE',
      timing: '10:30 AM – 01:00 PM',
      venue: 'Design Bunker — Lab 04',
      teamSize: '1 – 2 Operatives',
      prizePool: '₹20,000',
      shortDesc:
        'Architect an interactive command interface capable of tracking dimensional anomalies across Hawkins in real time.',
      fullDescription:
        'Participants receive a classified design brief on the spot and have 150 minutes to build an interactive, motion-rich web experience using React, Three.js/Canvas, or modern CSS.',
      rules: [
        'Use of React, Tailwind, GSAP, Three.js, or vanilla HTML/CSS/JS is allowed.',
        'Judged on Art Direction (35%), Interaction & Motion (35%), and Code Craft (30%).',
        'Pre-built commercial templates are strictly prohibited.'
      ],
      coordinators: [
        { name: 'Sneha R.', phone: '+91 98401 22714' },
        { name: 'Vikram Dev', phone: '+91 98401 22715' },
      ],
      registrationUrl: '#register-pass',
    },
    {
      id: 'tech-quiz',
      caseCode: 'TECHNICAL QUIZ',
      title: 'MIND FLAYER PROTOCOL',
      codename: 'Hive-Mind Technical Trivia & Rapid Buzzer',
      category: 'TECHNICAL',
      artifactType: 'COMPASS',
      timing: '11:00 AM – 01:00 PM',
      venue: 'Mini Auditorium — Sector B',
      teamSize: '2 Operatives',
      prizePool: '₹15,000',
      shortDesc:
        'Tap into the collective hive mind. Navigate hardware lore, silicon history, cryptography riddles, and system architecture.',
      fullDescription:
        'Three escalating rounds: Preliminary Written Cipher, Audio-Visual Silicon Forensics, and the High-Voltage Buzzer Finale where wrong answers cost dimensional stability points.',
      rules: [
        'Teams of exactly 2 members.',
        'Final round features negative marking (-10 points) on buzzer interrupts.',
        'Quizmaster’s decision is final and binding across all timelines.'
      ],
      coordinators: [
        { name: 'Pranav N.', phone: '+91 98401 22716' },
      ],
      registrationUrl: '#register-pass',
    },
    {
      id: 'hellfire-hunt',
      caseCode: 'MYSTERY & CRYPTIC HUNT',
      title: 'THE HELLFIRE CAMPAIGN',
      codename: 'Campus-Wide Investigative Trail & D20 Encounters',
      category: 'NON-TECHNICAL',
      artifactType: 'D20',
      timing: '01:45 PM – 03:30 PM',
      venue: 'Hawkins Woods Courtyard',
      teamSize: '3 – 4 Operatives',
      prizePool: '₹25,000',
      shortDesc:
        'Roll a natural 20. Decode QR ciphers, interrogate NPC informants, and locate the hidden portal before time runs out.',
      fullDescription:
        'Inspired by Eddie Munson’s legendary D&D campaigns, teams traverse physical checkpoints across the campus solving physical puzzles, Morse code radio transmissions, and tactical dice encounters.',
      rules: [
        'Teams of 3 to 4 operatives must stay together at all checkpoints.',
        'Tampering with clue totems for rival teams leads to instant elimination.',
        'At boss checkpoints, a physical D20 roll modifies your time bonus.'
      ],
      coordinators: [
        { name: 'Aditi Sharma', phone: '+91 98401 22717' },
        { name: 'Sanjay K.', phone: '+91 98401 22718' },
      ],
      registrationUrl: '#register-pass',
    },
    {
      id: 'starcourt-connections',
      caseCode: 'CONNECTIONS & AUDIO RIDDLES',
      title: 'STARCOURT TRANSMISSION',
      codename: 'Visual-Audio Connections & Synthwave Decode',
      category: 'NON-TECHNICAL',
      artifactType: 'CASSETTE',
      timing: '02:00 PM – 03:45 PM',
      venue: 'Seminar Hall 03',
      teamSize: '2 – 3 Operatives',
      prizePool: '₹15,000',
      shortDesc:
        'Crack the secret Russian radio broadcast hidden beneath Starcourt Mall through visual lateral thinking and retro synth cues.',
      fullDescription:
        'Connect seemingly unrelated visual frames, reversed 80s cassette snippets, and lateral logic puzzles under intense countdown pressure.',
      rules: [
        'Three stages: Lateral Frames, Reversed Cassette Audio, and Speed-Link Finale.',
        'Electronic gadgets are prohibited during active rounds.'
      ],
      coordinators: [
        { name: 'Meera Nair', phone: '+91 98401 22719' },
      ],
      registrationUrl: '#register-pass',
    },
  ] as SymposiumEvent[],

  timeline: [
    {
      id: 'mile-01',
      time: '08:30 AM',
      code: 'HAWKINS LAB GATE',
      title: 'SECURITY CLEARANCE & REGISTRATION',
      location: 'Main Atrium Reception',
      description:
        'Biometric check-in, ID badge issuance, and distribution of AF2K27 Classified Dossier kits.',
      progressMarker: 0.08,
    },
    {
      id: 'mile-02',
      time: '09:15 AM',
      code: 'BREACH INITIATION',
      title: 'INAUGURAL CEREMONY & KEYNOTE',
      location: 'Hawkins Main Auditorium',
      description:
        'Official opening of the Rift with Chief Guests, Faculty Conveners, and the AF2K27 Trailer reveal.',
      progressMarker: 0.27,
    },
    {
      id: 'mile-03',
      time: '10:00 AM',
      code: 'SECTOR ALPHA',
      title: 'TECHNICAL ARENAS GO LIVE',
      location: 'Cerebro Labs & Conference Halls',
      description:
        'Simultaneous kickoff of Project 001 (Paper Defense), Project 002 (Code Red), Project 003 (Cerebro UI), and Project 004 (Mind Flayer Quiz).',
      progressMarker: 0.50,
    },
    {
      id: 'mile-04',
      time: '01:00 PM',
      code: 'BENNY’S DINER',
      title: 'RECHARGE & EGGOS LUNCH BREAK',
      location: 'Starcourt Food Court',
      description:
        'Complimentary lunch buffet, synthwave live DJ set, and networking across visiting colleges.',
      progressMarker: 0.68,
    },
    {
      id: 'mile-05',
      time: '01:45 PM',
      code: 'MIRKWOOD TRAIL',
      title: 'NON-TECHNICAL & HELLFIRE CAMPAIGNS',
      location: 'Outdoor Woods & Seminar Arenas',
      description:
        'The Hellfire Cryptic Hunt and Starcourt Transmission take over the afternoon.',
      progressMarker: 0.84,
    },
    {
      id: 'mile-06',
      time: '04:00 PM',
      code: 'CLOSING THE GATE',
      title: 'VALEDICTORY & BOUNTY DISPERSAL',
      location: 'Hawkins Main Auditorium',
      description:
        'Championship trophy handover, ₹1,50,000 cash prize distribution, and closing of the dimensional rift.',
      progressMarker: 0.96,
    },
  ] as TimelineCheckpoint[],

  contacts: {
    facultyConveners: [
      { name: 'Dr. S. Ramesh Kumar', role: 'HOD & Symposium Chair', dept: 'Dept. of CSE' },
      { name: 'Dr. Anitha Rajendran', role: 'Faculty Coordinator', dept: 'Dept. of CSE' },
    ],
    studentSecretaries: [
      { name: 'Harish V.', role: 'Overall Symposium President', phone: '+91 98401 22701', email: 'president@af2k27.org' },
      { name: 'Nandhini S.', role: 'General Secretary', phone: '+91 98401 22702', email: 'secretary@af2k27.org' },
      { name: 'Gautham R.', role: 'Technical Head', phone: '+91 98401 22703', email: 'tech@af2k27.org' },
    ],
    socials: [
      { label: 'INSTAGRAM  @', href: 'https://instagram.com' },
      { label: 'GITHUB  AF2K27-LABS', href: 'https://github.com' },
      { label: 'LINKEDIN  AF2K27 SYMPOSIUM', href: 'https://linkedin.com' },
      { label: 'OFFICIAL PORTAL  AF3D.VERCEL.APP', href: 'https://af3d.vercel.app' },
    ],
  },
};
`,

  'src/components/canvas/UpsideDownWorld.tsx': `import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, Html, Line, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { scrollState } from '../../store/scrollStore';
import { SYMPOSIUM_CONFIG } from '../../data/af2k27Data';

const riftVertexShader = \`
  varying vec2 vUv;
  varying vec3 vPos;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.y * 2.5 + uTime * 2.2) * 0.18 + cos(pos.x * 3.0 - uTime * 1.7) * 0.15;
    pos.z += wave;
    vPos = pos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
\`;

const riftFragmentShader = \`
  varying vec2 vUv;
  varying vec3 vPos;
  uniform float uTime;
  uniform float uHoverBoost;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float n = noise(vec2(centered.y * 6.0, uTime * 0.9)) * 0.35
            + noise(vec2(centered.y * 18.0, -uTime * 1.8)) * 0.15;
    float crackWidth = (1.0 - abs(centered.y) * 0.88) * (0.28 + n);
    float dist = abs(centered.x + (n - 0.25) * 0.55);

    float core = smoothstep(crackWidth, 0.0, dist);
    float rim = smoothstep(crackWidth + 0.38, crackWidth * 0.3, dist) - core;
    float verticalFade = smoothstep(1.0, 0.15, abs(centered.y));

    vec3 crimson = vec3(0.91, 0.11, 0.21) * (2.3 + uHoverBoost);
    vec3 electricBlue = vec3(0.0, 0.94, 1.0) * 1.8;
    vec3 hotCore = vec3(1.0, 0.82, 0.75) * 2.8;

    float lightning = step(0.92, noise(vec2(centered.y * 24.0, uTime * 9.0))) * rim;
    vec3 color = mix(crimson * rim, hotCore, core) + electricBlue * lightning;

    float alpha = clamp((core + rim * 0.85) * verticalFade, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
\`;

const DimensionalRiftGate: React.FC = () => {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const outerRingRef = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHoverBoost: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uHoverBoost.value = scrollState.hoveredEventId ? 1.2 : 0.0;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = Math.sin(t * 0.3) * 0.08;
    }
  });

  return (
    <group position={[0, 1.5, -16]}>
      <mesh>
        <planeGeometry args={[9.5, 14, 64, 64]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={riftVertexShader}
          fragmentShader={riftFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group ref={outerRingRef}>
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const rx = Math.cos(angle) * 3.8;
          const ry = Math.sin(angle) * 5.6;
          return (
            <mesh
              key={i}
              position={[rx, ry, (i % 2 === 0 ? 1 : -1) * 0.5]}
              rotation={[angle * 0.3, angle, i * 0.5]}
            >
              <torusKnotGeometry args={[0.45, 0.08, 48, 8, 2, 3]} />
              <meshStandardMaterial
                color="#090b10"
                emissive="#E71D36"
                emissiveIntensity={0.45}
                roughness={0.4}
                metalness={0.8}
              />
            </mesh>
          );
        })}
      </group>

      <pointLight color="#E71D36" intensity={18} distance={28} decay={2} />
      <pointLight color="#00F0FF" position={[0, 2, 1.5]} intensity={6} distance={15} decay={2} />
    </group>
  );
};

const MindFlayerPresence: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const lightningLightRef = useRef<THREE.PointLight>(null);

  const tendrils = useMemo(() => {
    const curves: THREE.Vector3[][] = [];
    curves.push([
      new THREE.Vector3(0, -10, 0),
      new THREE.Vector3(0, 12, -2),
      new THREE.Vector3(1.5, 28, 0),
      new THREE.Vector3(0, 38, 2),
    ]);
    const limbConfigs = [
      [-6, 26, -18, 12, -32, -8],
      [-8, 30, -24, 20, -42, 2],
      [-5, 22, -16, 4, -26, -12],
      [-3, 32, -12, 38, -22, 26],
      [6, 26, 18, 12, 32, -8],
      [8, 30, 24, 20, 42, 2],
      [5, 22, 16, 4, 26, -12],
      [3, 32, 12, 38, 22, 26],
    ];
    limbConfigs.forEach(([x1, y1, x2, y2, x3, y3]) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 22, 0),
        new THREE.Vector3(x1, y1, -2),
        new THREE.Vector3(x2, y2, 3),
        new THREE.Vector3(x3, y3, -4),
      ]);
      curves.push(curve.getPoints(32));
    });
    return curves;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.4) * 1.2 - 4;
      groupRef.current.rotation.z = Math.sin(t * 0.25) * 0.03;
    }
    if (lightningLightRef.current) {
      const flash =
        Math.sin(t * 7.3) > 0.92 || Math.sin(t * 19.7 + 1.4) > 0.96
          ? 85 + Math.random() * 90
          : 8;
      lightningLightRef.current.intensity = THREE.MathUtils.lerp(
        lightningLightRef.current.intensity,
        flash,
        0.35
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -4, -185]} scale={[1.45, 1.45, 1.45]}>
      <pointLight
        ref={lightningLightRef}
        position={[0, 32, -18]}
        color="#E71D36"
        intensity={25}
        distance={260}
        decay={1.5}
      />
      <pointLight position={[-25, 20, -10]} color="#00F0FF" intensity={10} distance={140} />

      <mesh position={[0, 27, 0]}>
        <icosahedronGeometry args={[4.8, 2]} />
        <meshStandardMaterial color="#040407" roughness={0.9} metalness={0.2} />
      </mesh>

      {tendrils.map((pts, idx) => (
        <Line
          key={idx}
          points={pts}
          color="#06070B"
          lineWidth={idx === 0 ? 14 : 6}
        />
      ))}
    </group>
  );
};

const InstancedEnvironment: React.FC = () => {
  const monolithMeshRef = useRef<THREE.InstancedMesh>(null);
  const sporeMeshRef = useRef<THREE.InstancedMesh>(null);

  const monolithCount = 56;
  const sporeCount = 450;

  const monolithData = useMemo(() => {
    return Array.from({ length: monolithCount }).map((_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -i * 3.8 + 5;
      const x = side * (7.5 + Math.random() * 16);
      const y = -2 + Math.random() * 4;
      const scaleY = 8 + Math.random() * 18;
      const rotZ = (Math.random() - 0.5) * 0.28;
      return { x, y, z, scaleY, rotZ };
    });
  }, []);

  const sporeData = useMemo(() => {
    return Array.from({ length: sporeCount }).map(() => ({
      x: (Math.random() - 0.5) * 55,
      y: (Math.random() - 0.5) * 28,
      z: -Math.random() * 210 + 15,
      speed: 0.15 + Math.random() * 0.45,
      offset: Math.random() * Math.PI * 2,
      scale: 0.04 + Math.random() * 0.09,
    }));
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  React.useLayoutEffect(() => {
    if (!monolithMeshRef.current) return;
    monolithData.forEach((m, i) => {
      dummy.position.set(m.x, m.y, m.z);
      dummy.rotation.set(0, 0, m.rotZ);
      dummy.scale.set(1.1, m.scaleY, 1.1);
      dummy.updateMatrix();
      monolithMeshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    monolithMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, monolithData]);

  useFrame(({ clock }) => {
    if (!sporeMeshRef.current) return;
    const t = clock.getElapsedTime();
    const gravityDirection = scrollState.progress > 0.16 ? 1 : -0.5;

    for (let i = 0; i < sporeCount; i++) {
      const s = sporeData[i];
      const yPos = ((s.y + t * s.speed * gravityDirection + 14) % 28) - 14;
      const xPos = s.x + Math.sin(t * 0.6 + s.offset) * 0.8;
      dummy.position.set(xPos, yPos, s.z);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      sporeMeshRef.current.setMatrixAt(i, dummy.matrix);
    }
    sporeMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={monolithMeshRef} args={[undefined, undefined, monolithCount]}>
        <cylinderGeometry args={[0.35, 0.65, 1, 6]} />
        <meshStandardMaterial color="#0B0E14" roughness={0.85} metalness={0.3} />
      </instancedMesh>

      <instancedMesh ref={sporeMeshRef} args={[undefined, undefined, sporeCount]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#9BA8B8" transparent opacity={0.65} />
      </instancedMesh>

      <Sparkles
        count={220}
        scale={[38, 18, 190]}
        position={[0, 2, -90]}
        size={3.5}
        speed={0.35}
        color="#E71D36"
      />
    </group>
  );
};

const FloatingSymposiumArtifacts: React.FC = () => {
  const clockHandRef = useRef<THREE.Mesh>(null);
  const d20Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (clockHandRef.current) {
      clockHandRef.current.rotation.z = -t * 1.8;
    }
    if (d20Ref.current) {
      d20Ref.current.rotation.x = t * 0.5;
      d20Ref.current.rotation.y = t * 0.7;
    }
  });

  return (
    <group>
      <Float speed={1.6} rotationIntensity={0.35} floatIntensity={1.2}>
        <group position={[-4.8, 1.4, -58]} rotation={[0.1, 0.45, -0.08]}>
          <mesh>
            <boxGeometry args={[1.8, 4.8, 0.9]} />
            <meshStandardMaterial color="#1A0D0E" roughness={0.6} metalness={0.4} />
          </mesh>
          <mesh position={[0, 1.3, 0.48]}>
            <circleGeometry args={[0.65, 24]} />
            <meshBasicMaterial color="#EBE6DC" />
          </mesh>
          <mesh ref={clockHandRef} position={[0, 1.3, 0.5]}>
            <boxGeometry args={[0.06, 0.55, 0.02]} />
            <meshBasicMaterial color="#E71D36" />
          </mesh>
          <pointLight color="#E71D36" intensity={6} distance={10} position={[0, 1.3, 1.2]} />
        </group>
      </Float>

      <Float speed={2.2} rotationIntensity={0.6} floatIntensity={1.5}>
        <group position={[4.8, 2.0, -66]}>
          <mesh ref={d20Ref}>
            <icosahedronGeometry args={[1.55, 0]} />
            <meshStandardMaterial
              color="#14070A"
              emissive="#E71D36"
              emissiveIntensity={0.55}
              roughness={0.3}
              metalness={0.8}
            />
          </mesh>
          <mesh scale={1.58}>
            <icosahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#E71D36" wireframe />
          </mesh>
          <pointLight color="#E71D36" intensity={7} distance={12} />
        </group>
      </Float>

      <Float speed={1.5} rotationIntensity={0.4} floatIntensity={1.1}>
        <group position={[-5.2, 1.2, -84]} rotation={[0, 0.5, 0]}>
          <mesh>
            <boxGeometry args={[2.5, 2.0, 2.2]} />
            <meshStandardMaterial color="#12161F" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.05, 1.12]}>
            <planeGeometry args={[2.0, 1.5]} />
            <meshBasicMaterial color="#00F0FF" />
          </mesh>
          <pointLight color="#00F0FF" intensity={6} distance={12} position={[0, 0, 2]} />
        </group>
      </Float>

      <Float speed={1.8} rotationIntensity={0.5} floatIntensity={1.3}>
        <group position={[5.2, 1.5, -94]} rotation={[0.2, -0.5, 0.15]}>
          <mesh>
            <boxGeometry args={[1.1, 2.8, 0.65]} />
            <meshStandardMaterial color="#10131A" roughness={0.4} metalness={0.8} />
          </mesh>
          <mesh position={[0.35, 2.4, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 2.2, 12]} />
            <meshStandardMaterial color="#EBE6DC" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[-0.25, 1.1, 0.35]}>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshBasicMaterial color="#E71D36" />
          </mesh>
        </group>
      </Float>
    </group>
  );
};

const BicycleTimelineSequence: React.FC = () => {
  const bikeGroupRef = useRef<THREE.Group>(null);
  const frontWheelRef = useRef<THREE.Mesh>(null);
  const rearWheelRef = useRef<THREE.Mesh>(null);

  const roadCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -2.2, -112),
      new THREE.Vector3(-3.2, -2.2, -120),
      new THREE.Vector3(2.8, -2.2, -129),
      new THREE.Vector3(-2.6, -2.2, -138),
      new THREE.Vector3(2.4, -2.2, -147),
      new THREE.Vector3(0, -2.2, -158),
    ]);
  }, []);

  const roadPoints = useMemo(() => roadCurve.getPoints(90), [roadCurve]);

  const checkpointNodes = useMemo(() => {
    return SYMPOSIUM_CONFIG.timeline.map((item, idx) => {
      const pt = roadCurve.getPointAt(item.progressMarker);
      const sideOffset = idx % 2 === 0 ? -2.4 : 2.4;
      return {
        ...item,
        position: new THREE.Vector3(pt.x + sideOffset, pt.y, pt.z),
        roadCenter: pt,
      };
    });
  }, [roadCurve]);

  useFrame(() => {
    if (!bikeGroupRef.current) return;
    const rawBikeT = (scrollState.progress - 0.55) / 0.25;
    const bikeT = THREE.MathUtils.clamp(rawBikeT, 0.01, 0.99);

    const pos = roadCurve.getPointAt(bikeT);
    const tangent = roadCurve.getTangentAt(bikeT).normalize();

    bikeGroupRef.current.position.copy(pos);
    const targetLook = pos.clone().add(tangent);
    bikeGroupRef.current.lookAt(targetLook);

    const wheelSpin = bikeT * Math.PI * 28;
    if (frontWheelRef.current) frontWheelRef.current.rotation.x = wheelSpin;
    if (rearWheelRef.current) rearWheelRef.current.rotation.x = wheelSpin;
  });

  return (
    <group>
      <Line points={roadPoints} color="#E71D36" lineWidth={3} />

      <group ref={bikeGroupRef} position={[0, -2.2, -114]}>
        <mesh ref={rearWheelRef} position={[0, 0.55, -0.75]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.52, 0.05, 12, 28]} />
          <meshStandardMaterial color="#EBE6DC" metalness={0.8} roughness={0.3} />
        </mesh>

        <mesh ref={frontWheelRef} position={[0, 0.55, 0.75]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.52, 0.05, 12, 28]} />
          <meshStandardMaterial color="#EBE6DC" metalness={0.8} roughness={0.3} />
        </mesh>

        <Line
          points={[
            [0, 0.55, -0.75],
            [0, 1.15, -0.25],
            [0, 1.25, 0.55],
            [0, 0.55, 0.75],
            [0, 0.55, -0.15],
            [0, 1.15, -0.25],
          ]}
          color="#E71D36"
          lineWidth={4}
        />

        <Line
          points={[
            [-0.45, 1.65, 0.45],
            [-0.25, 1.3, 0.55],
            [0.25, 1.3, 0.55],
            [0.45, 1.65, 0.45],
          ]}
          color="#EBE6DC"
          lineWidth={3}
        />

        <mesh position={[0, 1.32, 0.65]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshBasicMaterial color="#FFF7D6" />
        </mesh>

        <mesh position={[0, 1.1, 4.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[2.2, 7.2, 24, 1, true]} />
          <meshBasicMaterial
            color="#FFF3C4"
            transparent
            opacity={0.16}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <pointLight
          position={[0, 1.4, 2.2]}
          color="#FFF3C4"
          intensity={14}
          distance={18}
          decay={1.8}
        />
      </group>

      {checkpointNodes.map((cp) => (
        <group key={cp.id} position={cp.position}>
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.05, 0.08, 3.6, 8]} />
            <meshStandardMaterial color="#1A1D26" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 3.7, 0]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshBasicMaterial color="#E71D36" />
          </mesh>
          <pointLight position={[0, 3.6, 0]} color="#E71D36" intensity={5} distance={10} />

          <Html position={[0, 2.5, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
            <div className="pointer-events-none select-none w-56 bg-[#050508]/90 border border-[#E71D36]/60 px-3 py-2 backdrop-blur-md shadow-neon">
              <div className="font-mono text-[10px] tracking-widest text-[#00F0FF]">
                {cp.time}{cp.code.split('//')[0]}
              </div>
              <div className="font-display text-xs font-bold text-[#EBE6DC] mt-0.5">
                {cp.title}
              </div>
              <div className="font-mono text-[10px] text-[#8A8D93] mt-0.5">
                {cp.location}
              </div>
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
};

const CameraSplineRig: React.FC = () => {
  const { camera } = useThree();
  const flashlightRef = useRef<THREE.PointLight>(null);
  const currentProgress = useRef(0);

  const cameraPath = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.5, 11),
      new THREE.Vector3(0, 1.5, -15),
      new THREE.Vector3(0, 1.6, -34),
      new THREE.Vector3(0.8, 1.8, -60),
      new THREE.Vector3(-0.8, 1.6, -88),
      new THREE.Vector3(0, 0.7, -115),
      new THREE.Vector3(-1.4, 0.6, -135),
      new THREE.Vector3(0, 0.8, -152),
      new THREE.Vector3(0, 1.2, -166),
    ]);
  }, []);

  const lookAtPath = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.5, -16),
      new THREE.Vector3(0, 1.6, -38),
      new THREE.Vector3(0, 2.2, -65),
      new THREE.Vector3(0, 1.6, -85),
      new THREE.Vector3(0, 1.4, -110),
      new THREE.Vector3(-1.5, -1.5, -126),
      new THREE.Vector3(1.2, -1.5, -146),
      new THREE.Vector3(0, 2.5, -175),
      new THREE.Vector3(0, 22.0, -195),
    ]);
  }, []);

  useFrame((_, delta) => {
    const damping = scrollState.reducedMotion ? 1.0 : Math.min(1, delta * 4.5);
    currentProgress.current = THREE.MathUtils.lerp(
      currentProgress.current,
      scrollState.progress,
      damping
    );

    const t = THREE.MathUtils.clamp(currentProgress.current, 0.001, 0.999);
    const camPos = cameraPath.getPointAt(t);
    const lookTarget = lookAtPath.getPointAt(t);

    const parallaxX = scrollState.pointerX * (scrollState.reducedMotion ? 0.1 : 0.85);
    const parallaxY = scrollState.pointerY * (scrollState.reducedMotion ? 0.1 : 0.55);

    camera.position.set(camPos.x + parallaxX, camPos.y + parallaxY, camPos.z);
    camera.lookAt(
      lookTarget.x + parallaxX * 1.4,
      lookTarget.y + parallaxY * 1.2,
      lookTarget.z
    );

    if (flashlightRef.current) {
      flashlightRef.current.position.set(
        camera.position.x + scrollState.pointerX * 6,
        camera.position.y + scrollState.pointerY * 4,
        camera.position.z - 4
      );
    }
  });

  return (
    <pointLight
      ref={flashlightRef}
      color={scrollState.hoveredEventId ? '#E71D36' : '#00F0FF'}
      intensity={scrollState.hoveredEventId ? 16 : 7}
      distance={22}
      decay={1.8}
    />
  );
};

export const UpsideDownWorld: React.FC = () => {
  return (
    <>
      <color attach="background" args={['#050508']} />
      <fogExp2 attach="fog" args={['#07090F', 0.022]} />

      <ambientLight intensity={0.35} color="#12161F" />
      <directionalLight position={[5, 15, 10]} intensity={0.8} color="#E71D36" />

      <CameraSplineRig />
      <DimensionalRiftGate />
      <MindFlayerPresence />
      <InstancedEnvironment />
      <FloatingSymposiumArtifacts />
      <BicycleTimelineSequence />

      <gridHelper args={[240, 120, '#E71D36', '#12161F']} position={[0, -2.25, -90]} />

      <EffectComposer disableNormalPass>
        <Bloom luminanceThreshold={0.28} mipmapBlur intensity={1.35} radius={0.65} />
        <Noise opacity={0.045} />
        <Vignette eskil={false} offset={0.18} darkness={0.92} />
      </EffectComposer>
    </>
  );
};
`,

  'src/components/ui/ClassifiedHUD.tsx': `import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Radio, ShieldAlert, Menu, X, FileText } from 'lucide-react';
import { scrollState } from '../../store/scrollStore';
import { soundEngine } from '../../utils/soundEngine';
import { SYMPOSIUM_CONFIG } from '../../data/af2k27Data';

const SCENE_LABELS: Record<number, { code: string; name: string; sector: string }> = {
  1: { code: 'SCENE 01 ', name: ' THE RIFT OPENS ', sector: 'HAWKINS LAB GATE 00.0M' },
  2: { code: 'SCENE 02 ', name: ' THE MANIFESTO ', sector: 'THE UPSIDE DOWN -34.0M' },
  3: { code: 'SCENE 03 ', name: ' SYMPOSIUM WORLD ', sector: 'ARTIFACT VAULT -60.0M' },
  4: { code: 'SCENE 04 ', name: ' CLASSIFIED CASE FILES ', sector: 'EVENT MONOLITHS -88.0M' },
  5: { code: 'SCENE 05 ', name: ' MIRKWOOD BICYCLE PATH ', sector: 'CHRONO TIMELINE  -130.0M' },
  6: { code: 'SCENE 06 ', name: ' HELLFIRE & LAB PASS ', sector: 'CLEARANCE OFFICE -152.0M' },
  7: { code: 'SCENE 07 ', name: ' CLOSING THE GATE ', sector: 'MIND FLAYER NEXUS -166.0M' },
};

interface ClassifiedHUDProps {
  onOpenRulebook: () => void;
  onJumpToSection: (sectionId: string) => void;
}

export const ClassifiedHUD: React.FC<ClassifiedHUDProps> = ({
  onOpenRulebook,
  onJumpToSection,
}) => {
  const [activeScene, setActiveScene] = useState(1);
  const [depthMeters, setDepthMeters] = useState('000.0');
  const [audioActive, setAudioActive] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveScene(scrollState.activeScene);
      setDepthMeters((scrollState.progress * 166).toFixed(1).padStart(5, '0'));
    }, 80);
    return () => clearInterval(interval);
  }, []);

  const handleAudioToggle = () => {
    const playing = soundEngine.toggleDrone();
    setAudioActive(playing);
  };

  const sceneMeta = SCENE_LABELS[activeScene] || SCENE_LABELS[1];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-4 sm:px-8 py-4 flex items-center justify-between border-b border-white/10 bg-[#050508]/70 backdrop-blur-md">
        <div className="pointer-events-auto flex items-center gap-4">
          <button onClick={() => onJumpToSection('scene-01')} className="text-left group">
            <div className="stranger-bar w-full mb-0.5 transition-all group-hover:w-3/4" />
            <span className="font-display font-black tracking-tighter text-xl sm:text-2xl text-[#EBE6DC] group-hover:text-[#E71D36] transition-colors">
              AF2K27
            </span>
            <span className="hidden sm:inline-block ml-2 font-mono text-[10px] tracking-[0.25em] text-[#E71D36] border border-[#E71D36]/50 px-1.5 py-0.5">
              SYMPOSIUM
            </span>
          </button>

          <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-white/10 font-mono text-[11px] text-[#8A8D93] tracking-widest">
            <Radio className="w-3.5 h-3.5 text-[#E71D36] animate-pulse" />
            <span>{sceneMeta.code}{sceneMeta.name}</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 pointer-events-auto font-mono text-xs tracking-widest text-[#8A8D93]">
          <button onClick={() => onJumpToSection('scene-02')} className="hover:text-[#E71D36] transition-colors">
            01.MANIFESTO
          </button>
          <button onClick={() => onJumpToSection('scene-03')} className="hover:text-[#E71D36] transition-colors">
            02.SECTORS
          </button>
          <button onClick={() => onJumpToSection('scene-04')} className="hover:text-[#E71D36] transition-colors">
            03.EVENTS
          </button>
          <button onClick={() => onJumpToSection('scene-05')} className="hover:text-[#E71D36] transition-colors">
            04.BICYCLE_TIMELINE
          </button>
          <button onClick={() => onJumpToSection('scene-06')} className="hover:text-[#E71D36] transition-colors">
            05.LAB_PASS
          </button>
        </nav>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            onClick={onOpenRulebook}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 border border-white/15 bg-[#12161F]/80 hover:border-[#00F0FF] text-[11px] font-mono tracking-wider text-[#EBE6DC] transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span>DOSSIER_RULES</span>
          </button>

          <button
            onClick={handleAudioToggle}
            aria-label="Toggle Synthwave Drone"
            className={\`flex items-center gap-2 px-3 py-1.5 border text-[11px] font-mono tracking-wider transition-all \${
              audioActive
                ? 'border-[#E71D36] bg-[#E71D36]/20 text-[#EBE6DC] shadow-neon'
                : 'border-white/20 bg-black/50 text-[#8A8D93] hover:text-white'
            }\`}
          >
            {audioActive ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#E71D36] animate-pulse" />
                <span className="hidden sm:inline">SYNTH: ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">SYNTH: OFF</span>
              </>
            )}
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 border border-white/20 bg-black/60 text-[#EBE6DC] hover:border-[#E71D36] transition-colors"
            aria-label="Toggle Classified Menu"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#050508]/95 backdrop-blur-xl flex flex-col justify-between p-8 sm:p-16 border-4 border-[#E71D36]/30">
          <div className="flex justify-between items-center">
            <span className="font-mono text-xs tracking-[0.3em] text-[#E71D36]">
               HAWKINS NATIONAL LABORATORY CLASSIFIED DIRECTORY 
            </span>
            <button
              onClick={() => setMenuOpen(false)}
              className="px-4 py-2 border border-[#E71D36] font-mono text-xs tracking-widest text-[#EBE6DC] hover:bg-[#E71D36]"
            >
              CLOSE [ESC]
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-auto">
            {[
              { id: 'scene-01', num: '01', title: 'THE ARRIVAL ENTER THE RIFT' },
              { id: 'scene-02', num: '02', title: 'THE MANIFESTO UPSIDE DOWN' },
              { id: 'scene-03', num: '03', title: 'SYMPOSIUM SECTORS & ARTIFACTS' },
              { id: 'scene-04', num: '04', title: 'FEATURED CASE FILE EVENTS' },
              { id: 'scene-05', num: '05', title: 'BICYCLE TIMELINE JOURNEY' },
              { id: 'scene-06', num: '06', title: 'HELLFIRE PASS & REGISTRATION' },
              { id: 'scene-07', num: '07', title: 'CLOSING THE GATE & CONTACTS' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setMenuOpen(false);
                  onJumpToSection(item.id);
                }}
                className="text-left p-4 border border-white/10 hover:border-[#E71D36] bg-[#12161F]/40 group transition-all"
              >
                <div className="font-mono text-xs text-[#E71D36] mb-1">SECTOR {item.num}</div>
                <div className="font-display text-xl sm:text-2xl text-[#EBE6DC] group-hover:translate-x-2 transition-transform">
                  {item.title}
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-between items-center gap-4 border-t border-white/10 pt-4 font-mono text-xs text-[#8A8D93]">
            <span>{SYMPOSIUM_CONFIG.dates} {SYMPOSIUM_CONFIG.venueName}</span>
            <span className="text-[#00F0FF]">CLEARANCE LEVEL: OMEGA</span>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none px-4 sm:px-8 py-3 flex items-center justify-between font-mono text-[10px] sm:text-xs tracking-[0.2em] text-[#8A8D93]">
        <div className="flex items-center gap-3 bg-[#050508]/80 border border-white/10 px-3 py-1.5 backdrop-blur-md">
          <ShieldAlert className="w-3.5 h-3.5 text-[#E71D36]" />
          <span>RIFT DEPTH: -{depthMeters}M</span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span className="hidden sm:inline text-[#00F0FF]">{sceneMeta.sector}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 bg-[#050508]/80 border border-white/10 px-3 py-2 backdrop-blur-md">
          {[1, 2, 3, 4, 5, 6, 7].map((num) => (
            <button
              key={num}
              onClick={() => onJumpToSection(\`scene-0\${num}\`)}
              title={\`Jump to Scene 0\${num}\`}
              className={\`h-2 transition-all \${
                activeScene === num
                  ? 'w-7 bg-[#E71D36] shadow-neon'
                  : 'w-2 bg-white/25 hover:bg-white/60'
              }\`}
            />
          ))}
        </div>
      </div>
    </>
  );
};
`,

  'src/components/ui/DossierModals.tsx': `import React from 'react';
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
              {event.caseCode} {event.category}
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
                    href={\`tel:\${c.phone}\`}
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
      \`====================================================================\`,
      \`AF2K27 SYMPOSIUM — CLASSIFIED HAWKINS LAB RULEBOOK DOSSIER\`,
      \`Dates: \${SYMPOSIUM_CONFIG.dates} | Venue: \${SYMPOSIUM_CONFIG.venueName}\`,
      \`Registration Pass: \${SYMPOSIUM_CONFIG.registrationFee}\`,
      \`====================================================================\\n\`,
      ...SYMPOSIUM_CONFIG.events.map(
        (ev) =>
          \`[\${ev.caseCode}] \${ev.title} (\${ev.category})\\nTiming: \${ev.timing} | Venue: \${ev.venue} | Prize: \${ev.prizePool}\\nRules:\\n\` +
          ev.rules.map((r, i) => \`  \${i + 1}. \${r}\`).join('\\n') +
          \`\\n\`
      ),
    ].join('\\n');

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
          <p>01. All operatives must carry a valid College Photo ID card.</p>
          <p>02. Reporting time at Hawkins Lab Main Gate is strictly 08:30 AM IST. Online & On-Spot verification closes at 09:30 AM.</p>
          <p>03. Operatives with a single ₹250 Clearance Pass may participate in up to 2 Technical + 2 Non-Technical events (subject to parallel slot timings).</p>
          <p>04. Dress Code: Smart Casuals or Formal Attire. Laptop & chargers are mandatory for Project 002 & Project 003.</p>
          <p>05. Certificates of Merit & Participation endorsed by the Department of Data Science will be issued to all verified attendees.</p>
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
`,

  'src/App.tsx': `import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowUpRight,
  Flame,
  Radio,
  Sparkles as SparklesIcon,
  Ticket,
} from 'lucide-react';
import { UpsideDownWorld } from './components/canvas/UpsideDownWorld';
import { ClassifiedHUD } from './components/ui/ClassifiedHUD';
import { EventCaseFileModal, RulebookModal } from './components/ui/DossierModals';
import { SYMPOSIUM_CONFIG, SymposiumEvent } from './data/af2k27Data';
import { scrollState } from './store/scrollStore';
import { soundEngine } from './utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [selectedEvent, setSelectedEvent] = useState<SymposiumEvent | null>(null);
  const [rulebookOpen, setRulebookOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'TECHNICAL' | 'NON-TECHNICAL'>('ALL');

  const [operativeName, setOperativeName] = useState('');
  const [operativeCollege, setOperativeCollege] = useState('');
  const [operativeEmail, setOperativeEmail] = useState('');
  const [operativeEvent, setOperativeEvent] = useState(SYMPOSIUM_CONFIG.events[0].title);
  const [passIssued, setPassIssued] = useState(false);
  const [passCode, setPassCode] = useState('HK-2027-011');

  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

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
        cursorDotRef.current.style.transform = \`translate3d(\${e.clientX}px, \${e.clientY}px, 0)\`;
        cursorRingRef.current.style.transform = \`translate3d(\${e.clientX}px, \${e.clientY}px, 0)\`;
      }
    };

    window.addEventListener('mousemove', handlePointerMove);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const handleJumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el && lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectRegisterForEvent = (eventTitle: string) => {
    setOperativeEvent(eventTitle);
    handleJumpToSection('scene-06');
  };

  const handleGeneratePass = (e: React.FormEvent) => {
    e.preventDefault();
    const randomDigits = Math.floor(100 + Math.random() * 900);
    setPassCode(\`HK-2K27-\${randomDigits}\`);
    setPassIssued(true);
    soundEngine.playRiftThunder();
  };

  const filteredEvents = SYMPOSIUM_CONFIG.events.filter((ev) =>
    filterCategory === 'ALL' ? true : ev.category === filterCategory
  );

  return (
    <div className="relative min-h-screen bg-[#050508] text-[#EBE6DC] selection:bg-[#E71D36]">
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
          camera={{ position: [0, 1.5, 11], fov: 50, near: 0.1, far: 300 }}
          dpr={[1, 1.75]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
        >
          <Suspense fallback={null}>
            <UpsideDownWorld />
          </Suspense>
        </Canvas>
      </div>

      <ClassifiedHUD
        onOpenRulebook={() => setRulebookOpen(true)}
        onJumpToSection={handleJumpToSection}
      />

      <main className="relative z-10">
        {/* SCENE 01 */}
        <section
          id="scene-01"
          className="min-h-screen flex flex-col justify-between px-6 sm:px-14 pt-28 pb-20"
        >
          <div className="max-w-7xl mx-auto w-full my-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-[#E71D36]/60 bg-[#050508]/75 backdrop-blur-md font-mono text-[11px] tracking-[0.28em] text-[#E71D36] mb-6">
              <Radio className="w-3.5 h-3.5 animate-ping" />
              <span>SECTOR 04 {SYMPOSIUM_CONFIG.code} STATE LEVEL SYMPOSIUM</span>
            </div>

            <div className="stranger-bar w-48 sm:w-80 mb-3" />
            <h1 className="stranger-title text-5xl sm:text-7xl lg:text-9xl font-black leading-[0.92] tracking-tight neon-flicker">
              IDEAS FROM
              <br />
              THE OTHER SIDE.
            </h1>
            <div className="stranger-bar w-64 sm:w-96 mt-3 mb-8" />

            <p className="max-w-xl font-sans text-base sm:text-xl text-[#EBE6DC]/90 leading-relaxed bg-[#050508]/65 backdrop-blur-sm p-4 border-l-2 border-[#E71D36]">
              {SYMPOSIUM_CONFIG.heroSubtext}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={() => handleJumpToSection('scene-06')}
                onMouseEnter={() => soundEngine.playHoverPulse()}
                className="px-7 py-4 bg-[#E71D36] hover:bg-[#ff223d] text-white font-mono text-xs sm:text-sm font-bold tracking-[0.25em] uppercase shadow-neon flex items-center gap-3 transition-all"
              >
                <span>OBTAIN LAB CLEARANCE PASS</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleJumpToSection('scene-04')}
                onMouseEnter={() => soundEngine.playHoverPulse()}
                className="px-6 py-4 border border-white/25 bg-[#050508]/80 hover:border-[#00F0FF] text-[#EBE6DC] font-mono text-xs sm:text-sm tracking-[0.2em] uppercase transition-all"
              >
                EXPLORE CASE FILES (06)
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-white/10 font-mono text-xs tracking-[0.25em] text-[#8A8D93]">
            <div className="flex items-center gap-3">
              <span className="inline-block w-2 h-2 rounded-full bg-[#E71D36] animate-ping" />
              <span className="text-[#EBE6DC]">SCROLL TO BREACH THE GATE</span>
            </div>
            <div>
              {SYMPOSIUM_CONFIG.dates}{SYMPOSIUM_CONFIG.collegeName}
            </div>
          </div>
        </section>

        {/* SCENE 02 */}
        <section
          id="scene-02"
          className="min-h-screen flex items-center px-6 sm:px-14 py-28"
        >
          <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 bg-[#050508]/80 border border-white/15 p-8 sm:p-12 backdrop-blur-xl shadow-2xl">
              <div className="font-mono text-xs tracking-[0.25em] text-[#00F0FF]">
                {SYMPOSIUM_CONFIG.manifesto.transmissionHeader}
              </div>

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

        {/* SCENE 03 */}
        <section
          id="scene-03"
          className="min-h-screen flex flex-col justify-center px-6 sm:px-14 py-28"
        >
          <div className="max-w-7xl mx-auto w-full">
            <div className="max-w-2xl mb-14">
              <span className="font-mono text-xs tracking-[0.3em] text-[#E71D36]">
                SCENE 03 FOUR DIMENSIONAL SECTORS
              </span>
              <h2 className="stranger-title-solid text-4xl sm:text-6xl font-black mt-2">
                ARTIFACTS OF THE RIFT.
              </h2>
              <p className="font-sans text-[#8A8D93] mt-3 text-base sm:text-lg">
                As the camera glides past our suspended 3D relics—Vecna’s Grandfather Clock, the Hellfire D20, the Cerebro CRT, and Hawkins Walkie-Talkie—choose your operational track.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {SYMPOSIUM_CONFIG.tracks.map((track, idx) => (
                <div
                  key={track.id}
                  onMouseEnter={() => soundEngine.playHoverPulse()}
                  className={\`p-8 bg-[#050508]/80 border border-white/15 hover:border-[#E71D36] backdrop-blur-lg transition-all \${
                    idx % 2 === 1 ? 'md:translate-y-12' : ''
                  }\`}
                >
                  <div className="flex items-center justify-between font-mono text-xs text-[#00F0FF] mb-3">
                    <span>{track.code}</span>
                    <span className="px-2 py-0.5 border border-[#00F0FF]/40 text-[10px]">
                      3D RELIC: {track.artifact}
                    </span>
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

        {/* SCENE 04 */}
        <section
          id="scene-04"
          className="min-h-screen flex flex-col justify-center px-6 sm:px-14 py-28"
        >
          <div className="max-w-7xl mx-auto w-full">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
              <div>
                <span className="font-mono text-xs tracking-[0.3em] text-[#E71D36]">
                  SCENE 04 HAWKINS LAB CASE FILES
                </span>
                <h2 className="stranger-title-solid text-4xl sm:text-6xl font-black mt-2">
                  CLASSIFIED EVENTS.
                </h2>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                {(['ALL', 'TECHNICAL', 'NON-TECHNICAL'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={\`px-4 py-2 border tracking-widest transition-all \${
                      filterCategory === cat
                        ? 'border-[#E71D36] bg-[#E71D36] text-white shadow-neon'
                        : 'border-white/20 bg-[#050508]/80 text-[#8A8D93] hover:text-white'
                    }\`}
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
                        className={\`px-2 py-0.5 text-[10px] border \${
                          ev.category === 'TECHNICAL'
                            ? 'border-[#00F0FF]/50 text-[#00F0FF]'
                            : 'border-[#E71D36]/50 text-[#E71D36]'
                        }\`}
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
                      <span className="text-[#00F0FF] font-bold">BOUNTY: {ev.prizePool}</span>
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

        {/* SCENE 05 */}
        <section
          id="scene-05"
          className="min-h-[165vh] flex flex-col justify-between px-6 sm:px-14 py-28"
        >
          <div className="max-w-7xl mx-auto w-full">
            <div className="max-w-xl bg-[#050508]/85 border border-[#E71D36]/50 p-6 sm:p-8 backdrop-blur-md">
              <span className="font-mono text-xs tracking-[0.3em] text-[#00F0FF]">
                SCENE 05 HAWKINS NIGHT BICYCLE PATROL
              </span>
              <h2 className="stranger-title-solid text-3xl sm:text-5xl font-black mt-2">
                THE CHRONO TIMELINE.
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#8A8D93] mt-2">
                Scroll to pedal the 3D vintage cruiser bicycle down Mirkwood Road. Its volumetric headlight beam illuminates each chronological checkpoint of the AF2K27 schedule in 3D space.
              </p>
            </div>

            <div className="mt-16 space-y-12 max-w-5xl mx-auto">
              {SYMPOSIUM_CONFIG.timeline.map((item, index) => (
                <div
                  key={item.id}
                  className={\`flex flex-col \${
                    index % 2 === 0 ? 'md:items-start' : 'md:items-end'
                  }\`}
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

        {/* SCENE 06 */}
        <section
          id="scene-06"
          className="min-h-screen flex items-center px-6 sm:px-14 py-28"
        >
          <div
            id="register-pass"
            className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-7 bg-[#070910]/90 border-2 border-[#E71D36] p-8 sm:p-10 backdrop-blur-xl shadow-neon">
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.25em] text-[#E71D36]">
                <Flame className="w-4 h-4" />
                <span>SCENE 06 JOIN THE HELLFIRE CLUB & LAB CLEARANCE</span>
              </div>

              <h2 className="stranger-title-solid text-3xl sm:text-5xl font-black mt-2">
                SECURITY CLEARANCE PASS.
              </h2>
              <p className="font-mono text-xs text-[#00F0FF] mt-1">
                ALL-ACCESS DELEGATE FEE: {SYMPOSIUM_CONFIG.registrationFee}
              </p>

              <form onSubmit={handleGeneratePass} className="mt-6 space-y-4 font-mono text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#8A8D93] mb-1">OPERATIVE FULL NAME *</label>
                    <input
                      type="text"
                      required
                      value={operativeName}
                      onChange={(e) => setOperativeName(e.target.value)}
                      placeholder="e.g. Dustin Henderson"
                      className="w-full px-3.5 py-3 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#E71D36] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#8A8D93] mb-1">INSTITUTION / COLLEGE *</label>
                    <input
                      type="text"
                      required
                      value={operativeCollege}
                      onChange={(e) => setOperativeCollege(e.target.value)}
                      placeholder="e.g. Hawkins Institute of Tech"
                      className="w-full px-3.5 py-3 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#E71D36] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#8A8D93] mb-1">COMMUNICATION EMAIL *</label>
                    <input
                      type="email"
                      required
                      value={operativeEmail}
                      onChange={(e) => setOperativeEmail(e.target.value)}
                      placeholder="operative@hawkinslab.org"
                      className="w-full px-3.5 py-3 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#E71D36] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#8A8D93] mb-1">PRIMARY CASE FILE EVENT *</label>
                    <select
                      value={operativeEvent}
                      onChange={(e) => setOperativeEvent(e.target.value)}
                      className="w-full px-3.5 py-3 bg-[#12161F] border border-white/20 text-[#EBE6DC] focus:border-[#E71D36] focus:outline-none"
                    >
                      {SYMPOSIUM_CONFIG.events.map((ev) => (
                        <option key={ev.id} value={ev.title}>
                          {ev.caseCode.split('//')[0]} — {ev.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    className="px-7 py-4 bg-[#E71D36] hover:bg-[#ff223d] text-white font-bold tracking-[0.2em] uppercase shadow-neon flex items-center gap-2 transition-all"
                  >
                    <Ticket className="w-4 h-4" />
                    <span>GENERATE CLEARANCE BADGE</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRulebookOpen(true)}
                    className="px-5 py-4 border border-white/20 hover:border-[#00F0FF] text-[#EBE6DC] tracking-widest uppercase"
                  >
                    VIEW RULEBOOK DOSSIER
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-5">
              <div className="p-7 bg-[#12161F]/95 border-2 border-[#00F0FF] shadow-rift relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[11px]">
                  <span className="text-[#00F0FF] font-bold">
                    HAWKINS NATIONAL LAB AF2K27
                  </span>
                  <span className="px-2 py-0.5 bg-[#E71D36] text-white font-bold">
                    LEVEL 04 PASS
                  </span>
                </div>

                <div className="my-6 space-y-3 font-mono text-xs">
                  <div>
                    <div className="text-[10px] text-[#8A8D93]">OPERATIVE DESIGNATION</div>
                    <div className="text-lg font-bold text-[#EBE6DC] uppercase">
                      {operativeName || 'UNREGISTERED OPERATIVE'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#8A8D93]">AFFILIATED SECTOR / COLLEGE</div>
                    <div className="text-sm text-[#EBE6DC]">
                      {operativeCollege || 'AWAITING TELEMETRY INPUT'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#8A8D93]">ASSIGNED CASE FILE</div>
                    <div className="text-sm text-[#00F0FF] font-bold">{operativeEvent}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="p-2 bg-black/50 border border-white/10">
                      <div className="text-[9px] text-[#8A8D93]">BADGE SERIAL</div>
                      <div className="text-xs text-[#E71D36] font-bold">{passCode}</div>
                    </div>
                    <div className="p-2 bg-black/50 border border-white/10">
                      <div className="text-[9px] text-[#8A8D93]">DATES</div>
                      <div className="text-xs text-[#EBE6DC]">{SYMPOSIUM_CONFIG.dates}</div>
                    </div>
                  </div>
                </div>

                {passIssued ? (
                  <div className="p-3 bg-[#E71D36]/20 border border-[#E71D36] font-mono text-xs text-[#EBE6DC] flex items-center justify-between">
                    <span>CLEARANCE GRANTED! CHECK EMAIL FOR QR PASS.</span>
                    <SparklesIcon className="w-4 h-4 text-[#E71D36]" />
                  </div>
                ) : (
                  <div className="font-mono text-[10px] text-[#8A8D93] tracking-widest uppercase">
                    * SUBMIT FORM TO ACTIVATE DIGITAL CLEARANCE CREDENTIAL
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 07 */}
        <section
          id="scene-07"
          className="min-h-screen flex flex-col justify-between px-6 sm:px-14 pt-28 pb-20"
        >
          <div className="max-w-7xl mx-auto w-full my-auto text-center">
            <span className="font-mono text-xs tracking-[0.35em] text-[#E71D36]">
              SCENE 07 THE MIND FLAYER NEXUS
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
                <div className="font-display text-lg text-[#EBE6DC] font-bold">
                  {SYMPOSIUM_CONFIG.collegeName}
                </div>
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
                    <div className="text-[#8A8D93] text-[11px]">{fac.role} — {fac.dept}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-[#E71D36] font-bold tracking-widest">
                  03. FIELD COMMANDERS (STUDENTS)
                </div>
                {SYMPOSIUM_CONFIG.contacts.studentSecretaries.map((st, i) => (
                  <div key={i} className="pt-1">
                    <div className="text-[#EBE6DC] font-bold">{st.name} ({st.role})</div>
                    <a
                      href={\`tel:\${st.phone}\`}
                      className="text-[#00F0FF] hover:underline block text-[11px]"
                    >
                      {st.phone} 
                       <a
                      href={\`mail:\${st.email}\`}
                      className="text-[#00F0FF] hover:underline block text-[11px]"
                    >
                      {st.email}
                    </a>
                  </div>
                ))}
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
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#EBE6DC] hover:text-[#E71D36] flex items-center justify-between border-b border-white/10 pb-1.5"
                    >
                      <span>{soc.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-[#8A8D93]">
              <span>© 2027 AF2K27 SYMPOSIUM ALL DIMENSIONAL RIGHTS RESERVED.</span>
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
    </div>
  );
}

export default App;
`,

  'src/main.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
};

console.log('\\n======================================================');
console.log('⚡ GENERATING AF2K27 SYMPOSIUM 3D PROJECT...');
console.log('======================================================\\n');

for (const [relativePath, content] of Object.entries(files)) {
  const fullPath = path.join(PROJECT_DIR, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`  [CREATED] ${relativePath}`);
}

// Create a downloadable .zip archive automatically using OS native archiver
const zipOutputPath = path.resolve(process.cwd(), 'af2k27-symposium-3d.zip');
try {
  if (fs.existsSync(zipOutputPath)) {
    fs.unlinkSync(zipOutputPath);
  }
  if (process.platform === 'win32') {
    execSync(
      `powershell -NoProfile -Command "Compress-Archive -Path '${PROJECT_DIR}\\*' -DestinationPath '${zipOutputPath}' -Force"`,
      { stdio: 'ignore' }
    );
  } else {
    execSync(`zip -r -q "${zipOutputPath}" af2k27-symposium-3d`, { stdio: 'ignore' });
  }
  console.log(`\\n📦 [ZIP CREATED] ${zipOutputPath}`);
} catch {
  console.log('\\nℹ️Project folder created at ./af2k27-symposium-3d (zip utility skipped).');
}

console.log('\\n✅ ALL FILES GENERATED! Run the following commands to start:\\n');
console.log('  cd af2k27-symposium-3d');
console.log('  npm install');
console.log('  npm run dev\\n');