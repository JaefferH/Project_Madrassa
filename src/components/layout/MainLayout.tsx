import React from 'react';
import { useAppStore, Screen } from '../../store/useAppStore';
import { t } from '../../lib/translations';
import { 
  LayoutDashboard, Users, UserCog, GraduationCap, 
  Wallet, BookOpen, Calendar, BookCheck, ScrollText, 
  LogOut, Menu, X, Globe, Settings, Activity,
  Banknote, MessageSquare, Briefcase, FileArchive, Shield, Landmark
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ScripturalBanner from './ScripturalBanner';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { userRole, currentScreen, setScreen, logout, currentLanguage, rtlMode, setLanguage, currentUser } = useAppStore();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  const adminMenu = [
    { id: 'admin_dashboard', icon: LayoutDashboard, label: t('dashboard', currentLanguage) },
    { id: 'admin_students', icon: Users, label: 'Student Portal' },
    { id: 'admin_teachers', icon: Briefcase, label: 'Teacher Portal' },
    { id: 'admin_teacher_attendance', icon: BookCheck, label: 'Teacher Attendance' },
    { id: 'admin_finance', icon: Landmark, label: 'Institute Finance Tracker' },
    { id: 'admin_courses', icon: BookOpen, label: t('courses', currentLanguage) },
    { id: 'admin_telegram', icon: MessageSquare, label: 'Telegram Hub' },
    { id: 'admin_semester_closure', icon: FileArchive, label: 'Semester Closure' },
    { id: 'admin_roster', icon: Shield, label: 'System Admins' },
  ];

  const teacherMenu = [
    { id: 'teacher_dashboard', icon: LayoutDashboard, label: t('dashboard', currentLanguage) },
    { id: 'teacher_roster', icon: Users, label: t('students', currentLanguage) },
    { id: 'teacher_attendance', icon: BookCheck, label: t('attendance', currentLanguage) },
    { id: 'teacher_gradebook', icon: GraduationCap, label: t('gradebook', currentLanguage) },
    { id: 'teacher_schedule', icon: Calendar, label: t('mySchedule', currentLanguage) },
    { id: 'teacher_salary', icon: ScrollText, label: t('salaryLedger', currentLanguage) },
  ];

  const menuItems = userRole === 'admin' ? adminMenu : teacherMenu;

  const settingsLabel = currentLanguage === 'ar' ? 'إعدادات الحساب' : currentLanguage === 'am' ? 'የሒሳብ ቅንብሮች' : 'Account Settings';

  return (
    <div
      className={`flex h-screen overflow-hidden ${rtlMode ? 'font-arabic' : 'font-sans'} relative`}
    >
      {/* ── Global Background: school-building.jpg + emerald overlay ── */}
      <div className="absolute inset-0 z-0 bg-[#021a12]">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url("/5877690125452512689_120.jpg")' }}
        />
        {/* Dark emerald green semi-transparent overlay - higher opacity for contrast */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        {/* Subtle vignette for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,transparent_40%,rgba(2,15,10,0.85)_100%)]" />
      </div>

      {/* ── Sidebar ─────────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className={`relative z-20 flex flex-col shrink-0 border-r border-white/10 ${rtlMode ? 'order-last border-r-0 border-l border-l-white/10' : ''}`}
            style={{
              background: 'linear-gradient(180deg, rgba(6,78,59,0.92) 0%, rgba(4,55,41,0.95) 100%)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
            }}
          >
            {/* Gold top-border accent */}
            <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-transparent via-[#d4af37]/60 to-transparent" />

            {/* Logo Area */}
            <div className="h-20 flex items-center justify-center border-b border-white/10 shrink-0 px-4">
              <h1 className="text-[#d4af37] font-bold text-center leading-tight truncate px-2 text-sm md:text-base font-arabic">
                {t('title', currentLanguage)}
              </h1>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentScreen === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setScreen(item.id as Screen)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isActive
                        ? 'bg-[#d4af37] text-[#064e3b] font-bold shadow-[0_0_20px_rgba(212,175,55,0.35)]'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={20} className={isActive ? 'text-[#064e3b]' : 'text-[#d4af37]/70'} />
                    <span className="text-sm">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Bottom: Account Settings + Logout */}
            <div className="p-4 border-t border-white/10 space-y-1">
              {/* Account Settings */}
              <button
                onClick={() => setScreen('account_settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  currentScreen === 'account_settings'
                    ? 'bg-[#d4af37] text-[#064e3b] font-bold shadow-[0_0_20px_rgba(212,175,55,0.35)]'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Settings size={20} className={currentScreen === 'account_settings' ? 'text-[#064e3b]' : 'text-[#d4af37]/70'} />
                <span className="text-sm">{settingsLabel}</span>
              </button>

              {/* User identity chip */}
              <div className="flex items-center gap-3 px-4 py-2">
                <div className="w-8 h-8 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] font-bold text-sm shrink-0">
                  {(currentUser?.name?.[0] || (userRole === 'admin' ? 'A' : 'T')).toUpperCase()}
                </div>
                <span className="text-white/50 text-xs truncate">{currentUser?.name || ''}</span>
              </div>

              {/* Logout */}
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
              >
                <LogOut size={20} />
                <span className="text-sm">{t('logout', currentLanguage)}</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main Content Area ──────────────────────────────────────── */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header
          className="h-20 flex items-center justify-between px-6 shrink-0 z-10 border-b border-white/10"
          style={{
            background: 'rgba(6,78,59,0.70)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h2 className="text-xl font-bold text-white capitalize hidden md:block drop-shadow-sm">
              {currentScreen === 'account_settings'
                ? settingsLabel
                : t(currentScreen.split('_')[1] || 'dashboard', currentLanguage)}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            <div
              className="flex items-center rounded-xl p-1 gap-0.5 border border-white/15"
              style={{ background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(8px)' }}
            >
              <Globe size={16} className="mx-2 text-white/50" />
              {(['en', 'am', 'ar'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-3 py-1 text-xs rounded-lg transition-all font-medium ${
                    currentLanguage === lang
                      ? 'bg-[#d4af37] text-[#064e3b] font-bold shadow-sm'
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="w-10 h-10 rounded-full bg-[#d4af37]/20 flex items-center justify-center text-[#d4af37] font-bold border border-[#d4af37]/30 shadow-sm text-sm">
              {(currentUser?.name?.[0] || (userRole === 'admin' ? 'A' : 'T')).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto space-y-5">
            {/* ── Scriptural Banner: shown on ALL authenticated screens ── */}
            <ScripturalBanner />

            {/* Child content */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              key={currentScreen}
            >
              {children}
            </motion.div>
          </div>

          {/* Signature Footer */}
          <footer className="mt-10 pb-4 text-center">
            <p className="text-white/25 text-xs tracking-wide">
              Developed by: <span className="text-[#d4af37]/50 font-semibold">Jaeffer Hussein</span> ·{' '}
              <a href="mailto:Jaefferhussein@gmail.com" className="hover:text-white/50 transition-colors">
                Jaefferhussein@gmail.com
              </a>
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
