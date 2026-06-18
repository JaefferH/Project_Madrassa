import { motion } from 'framer-motion';
import { useAppStore, Language } from '../store/useAppStore';
import { translations } from '../lib/translations';
import ScripturalQuote from '../components/ScripturalQuote';

const CornerArch = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 100 100" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={`absolute w-32 h-32 opacity-60 drop-shadow-lg ${className}`}
  >
    <path 
      d="M100 0H0V100C0 44.7715 44.7715 0 100 0Z" 
      stroke="#d4af37"
      strokeWidth="2" 
      fill="url(#gold-gradient-corner)"
      fillOpacity="0.15"
    />
    <path 
      d="M100 20H20V100C20 55.8172 55.8172 20 100 20Z" 
      stroke="#d4af37" 
      strokeWidth="1" 
      strokeDasharray="4 4"
    />
    <defs>
      <linearGradient id="gold-gradient-corner" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop stopColor="#d4af37" />
        <stop offset="1" stopColor="#d4af37" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

const LanguageSelector = () => {
  const { currentLanguage, setLanguage } = useAppStore();

  return (
    <div className="absolute top-8 right-8 flex gap-3 z-50 p-2 rounded-full bg-black/40 backdrop-blur-md border border-[#d4af37]/30 shadow-lg">
      {(['en', 'am', 'ar'] as Language[]).map((lang) => (
        <button
          key={lang}
          onClick={() => setLanguage(lang)}
          className={`px-5 py-2 rounded-full transition-all font-medium tracking-wide text-sm ${
            currentLanguage === lang 
              ? 'bg-gradient-to-r from-[#d4af37] to-[#e0c25c] text-[#064e3b] font-bold shadow-[0_0_15px_rgba(212,175,55,0.6)]' 
              : 'text-white/80 hover:text-white hover:bg-white/10'
          }`}
        >
          {lang === 'en' ? 'English' : lang === 'am' ? 'አማርኛ' : 'العربية'}
        </button>
      ))}
    </div>
  );
};

export default function LandingPage() {
  const { setScreen } = useAppStore();

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-between overflow-hidden bg-[#064e3b] font-sans selection:bg-[#d4af37] selection:text-[#064e3b]">
      
      {/* Background Layer: Institute Photo with 100% Visibility */}
      <div className="absolute inset-0 z-0 bg-black">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          style={{ backgroundImage: 'url("/school-building.jpg")' }}
        ></div>
        {/* Minimal gradient at the very top and bottom only to protect header/footer text */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/60 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-black/80 to-transparent"></div>
      </div>

      {/* Geometric Framing Accents */}
      <CornerArch className="top-0 left-0" />
      <CornerArch className="top-0 right-0 transform scale-x-[-1]" />
      <CornerArch className="bottom-0 left-0 transform scale-y-[-1]" />
      <CornerArch className="bottom-0 right-0 transform scale-x-[-1] scale-y-[-1]" />

      <LanguageSelector />

      {/* Main Content */}
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center w-full px-6 py-24">
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="text-center space-y-16 w-full"
        >
          {/* Titles Stack with Glassmorphism backing for extra readability */}
          <div className="inline-flex flex-col items-center p-8 md:p-12 rounded-3xl bg-[#064e3b]/40 backdrop-blur-md border border-[#d4af37]/40 shadow-2xl">
            
            {/* Arabic Title */}
            <div className="relative py-8 px-12 border-b border-[#d4af37]/30 mb-8">
              <h1 
                className="relative text-5xl md:text-7xl lg:text-8xl font-extrabold font-arabic leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
                dir="rtl"
                style={{
                  background: 'linear-gradient(to right, #e0c25c, #f9f871, #d4af37)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                {translations.title.ar}
              </h1>
            </div>

            {/* Amharic Title */}
            <h2 className="text-3xl md:text-4xl lg:text-5xl text-white font-serif tracking-wide drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] mb-6">
              {translations.title.am}
            </h2>

            {/* English Title */}
            <h3 className="text-lg md:text-2xl lg:text-3xl text-white/90 font-light tracking-[0.3em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              {translations.title.en}
            </h3>

          </div>

          {/* Scriptural Quotation Engine */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.9 }}
          >
            <ScripturalQuote variant="card" />
          </motion.div>

          {/* Entry Button */}
          <motion.div 
            className="pt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1 }}
          >
            <button
              onClick={() => setScreen('auth')}
              className="group relative px-10 md:px-14 py-5 md:py-6 rounded-full overflow-hidden shadow-[0_0_40px_rgba(212,175,55,0.4)] transition-all hover:scale-105 hover:shadow-[0_0_80px_rgba(212,175,55,0.6)] border border-[#d4af37]/50"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#b39024] via-[#d4af37] to-[#e0c25c]"></div>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out"></div>
              <span className="relative flex items-center justify-center gap-3 md:gap-5 text-[#064e3b] font-extrabold text-xl md:text-2xl tracking-wider drop-shadow-sm">
                Enter Portal <span className="text-[#064e3b]/30 text-2xl md:text-3xl font-light">|</span> ግቡ <span className="text-[#064e3b]/30 text-2xl md:text-3xl font-light">|</span> ادخل
              </span>
            </button>
          </motion.div>

        </motion.div>
      </main>

      {/* Fixed Immutable Signature Footer */}
      <footer className="relative z-10 w-full text-center pb-8 pt-4 bg-gradient-to-t from-black/60 to-transparent">
        <div className="inline-block text-white/70 text-sm leading-relaxed tracking-wide font-light">
          <p>Developed by:</p>
          <p className="font-bold text-[#d4af37] text-base tracking-widest mt-1">Jaeffer Hussein</p>
          <a href="mailto:Jaefferhussein@gmail.com" className="hover:text-white transition-colors">Jaefferhussein@gmail.com</a>
        </div>
      </footer>
    </div>
  );
}
