import React, { useEffect, useState } from 'react';
import { FileText, Menu, X } from 'lucide-react';
import { SYMPOSIUM_CONFIG } from '../../data/af2k27Data';
import collegeLogo from '../../assets/college.png';
import festLogo from '../../assets/logo.png';
import deptLogo from '../../assets/department.png';
import AuthWidget from '../auth/AuthWidget';
import { useAuth } from '../../auth/AuthProvider';
import { supabase } from '../../lib/supabase';

interface ClassifiedHUDProps {
  onOpenRulebook: () => void;
  onJumpToSection: (sectionId: string) => void;
  onAuthSuccess?: (action: 'signin' | 'signup', email: string) => void;
  onOpenAdminLogs?: () => void;
}
//
type AuthInitialMode = 'signin' | 'signup' | 'forgot' | 'recovery';

export const ClassifiedHUD: React.FC<ClassifiedHUDProps> = ({
  onOpenRulebook,
  onJumpToSection,
  onAuthSuccess,
  onOpenAdminLogs,
}) => {
  const { user, role } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<AuthInitialMode>('signin');

  const userInitial = user?.email?.trim().charAt(0).toUpperCase() || 'U';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setAuthOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const hasResetParam = url.searchParams.get('reset') === '1';
    const hasRecoveryHash = window.location.hash.includes('type=recovery');

    if (hasResetParam || hasRecoveryHash) {
      setAuthInitialMode('recovery');
      setMenuOpen(false);
      setAuthOpen(true);

      if (hasResetParam) {
        url.searchParams.delete('reset');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    }

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthInitialMode('recovery');
        setMenuOpen(false);
        setAuthOpen(true);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const openAuthModal = (mode: AuthInitialMode = 'signin') => {
    setAuthInitialMode(mode);
    setMenuOpen(false);
    setAuthOpen(true);
  };

  return (
    <>
      <AuthWidget
        open={authOpen}
        initialMode={authInitialMode}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(action, email) => {
          setAuthOpen(false);
          onAuthSuccess?.(action, email);
        }}
      />

      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-4 sm:px-8 py-3 flex items-center justify-between border-b border-white/10 bg-[#050508]/70 backdrop-blur-md">
        {/* Left: College Logo */}
        <div className="pointer-events-auto flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onJumpToSection('scene-01');
            }}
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

        {/* Fest Logo */}
        <div className="pointer-events-auto flex items-center shrink-0">
          <img
            src={festLogo}
            alt="AF2K27"
            className="h-10 sm:h-12 w-auto object-contain transition-transform hover:scale-105 tracking-tight neon-flicker"
          />
        </div>

        {/* Center: Navigation */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6 pointer-events-auto font-mono text-[11px] lg:text-xs tracking-wider text-[#8A8D93]">
          <button
            type="button"
            onClick={() => onJumpToSection('scene-02')}
            className="hover:text-[#E71D36] transition-colors whitespace-nowrap"
          >
            01.MANIFESTO
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('scene-03')}
            className="hover:text-[#E71D36] transition-colors whitespace-nowrap"
          >
            02.SECTORS
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('scene-04')}
            className="hover:text-[#E71D36] transition-colors whitespace-nowrap"
          >
            03.EVENTS
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('scene-05')}
            className="hover:text-[#E71D36] transition-colors whitespace-nowrap"
          >
            04.TIMELINE
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('scene-06')}
            className="hover:text-[#E71D36] transition-colors whitespace-nowrap"
          >
            05.LAB_PASS
          </button>
        </nav>

        {/* Right: Controls + Department Logo */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenRulebook}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 border border-white/15 bg-[#12161F]/80 hover:border-[#00F0FF] text-[11px] font-mono tracking-wider text-[#EBE6DC] transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span>DOSSIER_RULES</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              title={user.email ?? 'Participant Profile'}
              aria-label="Account profile"
              className="w-9 h-9 rounded-full border border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF] hover:bg-[#00F0FF] hover:text-black font-mono text-sm font-bold flex items-center justify-center transition-colors"
            >
              {userInitial}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="px-4 py-2 border border-[#E71D36] font-mono text-xs tracking-widest text-[#EBE6DC] hover:bg-[#E71D36] transition-colors"
            >
              LOGIN
            </button>
          )}

          {role === 'ADMIN' && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAdminLogs?.();
              }}
              className="px-3 py-1.5 border border-[#00F0FF] bg-[#00F0FF]/10 text-[#00F0FF] hover:bg-[#00F0FF] hover:text-black font-mono text-[11px] tracking-widest transition-colors"
            >
              ADMIN LOGS
            </button>
          )}

          <button
            type="button"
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
              HAWKINS NATIONAL LAB
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="px-4 py-2 border border-[#E71D36] font-mono text-xs tracking-widest text-[#EBE6DC] hover:bg-[#E71D36]"
            >
              X
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-auto">
            {[
              { id: 'scene-01', num: '01', title: 'ENTER THE RIFT' },
              { id: 'scene-02', num: '02', title: 'UPSIDE DOWN' },
              { id: 'scene-03', num: '03', title: 'SECTORS & ARTIFACTS' },
              { id: 'scene-04', num: '04', title: 'CASE FILES' },
              { id: 'scene-05', num: '05', title: 'TIMELINE JOURNEY' },
              { id: 'scene-06', num: '06', title: 'HELLFIRE REGISTRATION' },
              { id: 'scene-07', num: '07', title: 'GATE CLOSING' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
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
            <span>
              {SYMPOSIUM_CONFIG.dates} {SYMPOSIUM_CONFIG.venueName}
            </span>
            <span className="text-[#00F0FF]">CLEARANCE LEVEL: OMEGA</span>
          </div>
        </div>
      )}
    </>
  );
};
