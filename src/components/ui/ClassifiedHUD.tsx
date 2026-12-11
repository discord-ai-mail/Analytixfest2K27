import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Radio, ShieldAlert, Menu, X, FileText } from 'lucide-react';
import { scrollState } from '../../store/scrollStore';
import { soundEngine } from '../../utils/soundEngine';
import { SYMPOSIUM_CONFIG } from '../../data/af2k27Data';
import collegeLogo from '../../assets/college.png';
import festLogo from '../../assets/logo.png';
import deptLogo from '../../assets/department.png'
import AuthWidget from '../auth/AuthWidget';

const SCENE_LABELS: Record<number, { code: string; name: string; sector: string }> = {
  1: { code: 'SCENE 01 ', name: ' THE RIFT OPENS', sector: 'HAWKINS LAB GATE 00.0M' },
  2: { code: 'SCENE 02 ', name: ' THE MANIFESTO', sector: 'THE UPSIDE DOWN -34.0M' },
  3: { code: 'SCENE 03 ', name: ' SYMPOSIUM WORLD', sector: 'ARTIFACT VAULT -60.0M' },
  4: { code: 'SCENE 04 ', name: ' CLASSIFIED CASE FILES', sector: 'EVENT MONOLITHS  -88.0M' },
  5: { code: 'SCENE 05 ', name: ' MIRKWOOD BICYCLE PATH', sector: 'CHRONO TIMELINE  -130.0M' },
  6: { code: 'SCENE 06 ', name: ' HELLFIRE & LAB PASS', sector: 'CLEARANCE OFFICE  -152.0M' },
  7: { code: 'SCENE 07 ', name: ' CLOSING THE GATE', sector: 'MIND FLAYER NEXUS  -166.0M' },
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
  const [authOpen, setAuthOpen] = useState(false);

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
     <AuthWidget
      open={authOpen}
      onClose={() => setAuthOpen(false)}
      onAuthenticated={() => {
        setAuthOpen(false);
        setMenuOpen(true);
      }}
    />

     <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-4 sm:px-8 py-3 flex items-center justify-between border-b border-white/10 bg-[#050508]/70 backdrop-blur-md">
  {/* Left: Larger College Logo */}
  <div className="pointer-events-auto flex items-center gap-3 shrink-0">
    <button
      onClick={() => onJumpToSection('scene-01')}
      aria-label="AF2K27 Home"
      className="text-left group flex items-center"
    >
      <img
        src={collegeLogo}
        alt="Bishop Heber College Logo"
        className="h-10 sm:h-12 w-auto object-contain transition-transform group-hover:scale-105 tracking-tight neon-flicker"
      />
    </button>
  </div>

  {/* Right: Fest Logo */}
  <div className="pointer-events-auto flex items-center shrink-0">
    <img
      src={festLogo}
      alt="AF2K27"
      className="h-10 sm:h-12 w-auto object-contain transition-transform hover:scale-105 tracking-tight neon-flicker"
    />
  </div>
  {/* Center: Compact Navigation */}
  <nav className="hidden md:flex items-center gap-4 lg:gap-6 pointer-events-auto font-mono text-[11px] lg:text-xs tracking-wider text-[#8A8D93]">
    <button onClick={() => onJumpToSection('scene-02')} className="hover:text-[#E71D36] transition-colors whitespace-nowrap">
      01.MANIFESTO
    </button>
    <button onClick={() => onJumpToSection('scene-03')} className="hover:text-[#E71D36] transition-colors whitespace-nowrap">
      02.SECTORS
    </button>
    <button onClick={() => onJumpToSection('scene-04')} className="hover:text-[#E71D36] transition-colors whitespace-nowrap">
      03.EVENTS
    </button>
    <button onClick={() => onJumpToSection('scene-05')} className="hover:text-[#E71D36] transition-colors whitespace-nowrap">
      04.BICYCLE_TIMELINE
    </button>
    <button onClick={() => onJumpToSection('scene-06')} className="hover:text-[#E71D36] transition-colors whitespace-nowrap">
      05.LAB_PASS
    </button>
  </nav>



  {/* Right: Controls + Larger Circular Department Logo */}
  <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5 shrink-0">
   
    <button
      onClick={onOpenRulebook}
      className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 border border-white/15 bg-[#12161F]/80 hover:border-[#00F0FF] text-[11px] font-mono tracking-wider text-[#EBE6DC] transition-all"
    >
      <FileText className="w-3.5 h-3.5 text-[#00F0FF]" />
      <span>DOSSIER_RULES</span>
    </button>
 <button
  type="button"
  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 border border-white/15 bg-[#12161F]/80 hover:border-[#00F0FF] text-[11px] font-mono tracking-wider text-[#EBE6DC] transition-all"
  onClick={() => setAuthOpen(true)}
>
  LOGIN / REGISTER
</button>

    {/* <button
      onClick={handleAudioToggle}
      aria-label="Toggle Synthwave Drone"
      className={`flex items-center gap-1.5 px-2.5 py-1.5 border text-[11px] font-mono tracking-wider transition-all ${
        audioActive
          ? 'border-[#E71D36] bg-[#E71D36]/20 text-[#EBE6DC] shadow-neon'
          : 'border-white/20 bg-black/50 text-[#8A8D93] hover:text-white'
      }`}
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
    </button> */}



    <button
      onClick={() => setMenuOpen(!menuOpen)}
      className="p-2 border border-white/20 bg-black/60 text-[#EBE6DC] hover:border-[#E71D36] transition-colors"
      aria-label="Toggle Classified Menu"
    >
      {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
    </button>

    <img
      src={deptLogo}
      alt="Department of Data Science Logo"
      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border border-white/25 shrink-0 tracking-tight neon-flicker"
    />
  </div>
</header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#050508]/95 backdrop-blur-xl flex flex-col justify-between p-8 sm:p-16 border-4 border-[#E71D36]/30">
          <div className="flex justify-between items-center">
            <span className="font-mono text-xs tracking-[0.3em] text-[#E71D36]">
              HAWKINS NATIONAL LABORATORY  CLASSIFIED DIRECTORY 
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
              { id: 'scene-02', num: '02', title: 'THE MANIFESTO  UPSIDE DOWN' },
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
            <span>{SYMPOSIUM_CONFIG.dates}{SYMPOSIUM_CONFIG.venueName}</span>
            <span className="text-[#00F0FF]">CLEARANCE LEVEL: OMEGA</span>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none px-4 sm:px-8 py-3 flex items-center justify-between font-mono text-[10px] sm:text-xs tracking-[0.2em] text-[#8A8D93]">
       
      </div>
    </>
  );
};
