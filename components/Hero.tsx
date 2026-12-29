
import React from 'react';
import { Language } from '../lib/types';
import { UI_STRINGS } from '../lib/translations';
import { Star, ArrowRight, UserPlus, LogIn } from 'lucide-react';

interface HeroProps {
  onStartBrowsing: () => void;
  onAuthClick: (mode: 'login' | 'register') => void;
  currentLanguage: Language;
}

const Hero: React.FC<HeroProps> = ({ onStartBrowsing, onAuthClick, currentLanguage }) => {
  const t = UI_STRINGS[currentLanguage];

  return (
    <div className="relative overflow-hidden bg-oprent-purple pt-16 pb-24 md:pt-24 md:pb-32">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-oprent-yellow/5 rounded-full blur-[120px] -mr-96 -mt-96 animate-pulse-slow"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-white/5 rounded-full blur-[100px] -ml-48 -mb-48"></div>
      
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Content */}
          <div className="lg:col-span-7 text-left space-y-8">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 animate-fade-in-down">
              <span className="flex h-2 w-2 rounded-full bg-oprent-yellow animate-ping"></span>
              <span className="text-oprent-yellow text-[10px] font-black uppercase tracking-[0.2em]">Listing is now 100% Free</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[0.9] tracking-tighter animate-fade-in-left">
              {t.slogan.split('?')[0]}? <br/>
              <span className="text-oprent-yellow">{t.slogan.split('?')[1] || ''}</span>
            </h1>
            
            <p className="text-gray-400 text-lg md:text-xl max-w-xl font-medium leading-relaxed animate-fade-in-left delay-100">
              {t.tagline}
            </p>
            
            <div className="flex flex-wrap items-center gap-4 pt-4 animate-fade-in-up">
              <button 
                onClick={onStartBrowsing}
                className="bg-oprent-yellow text-oprent-purple text-lg px-8 py-4 rounded-2xl font-black hover:bg-yellow-400 hover:scale-105 transition-all shadow-[0_20px_50px_rgba(255,215,0,0.2)] active:scale-95 flex items-center gap-3"
              >
                {t.startBrowsing}
                <ArrowRight size={20} />
              </button>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => onAuthClick('login')}
                  className="bg-white/10 backdrop-blur-md border-2 border-white/10 text-white text-lg px-6 py-4 rounded-2xl font-bold hover:bg-white/20 transition-all active:scale-95 flex items-center gap-2"
                >
                  <LogIn size={20} className="text-oprent-yellow" />
                  Sign In
                </button>
                <button 
                  onClick={() => onAuthClick('register')}
                  className="bg-white/10 backdrop-blur-md border-2 border-white/10 text-white text-lg px-6 py-4 rounded-2xl font-bold hover:bg-white/20 transition-all active:scale-95 flex items-center gap-2"
                >
                  <UserPlus size={20} className="text-oprent-yellow" />
                  Register
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Feature Card */}
          <div className="lg:col-span-5 hidden lg:block perspective-1000">
            <div className="relative transform hover:rotate-y-12 transition-transform duration-700 animate-float">
              {/* Feature Card */}
              <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[40px] p-8 shadow-2xl overflow-hidden">
                <div className="aspect-square rounded-3xl overflow-hidden mb-6 relative group">
                  <img 
                    src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                    alt="Featured Rental"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-2xl flex items-center gap-2 shadow-lg">
                    <Star className="text-oprent-yellow fill-oprent-yellow" size={14} />
                    <span className="text-oprent-purple font-black text-xs">4.9 (2k+ Reviews)</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-black text-2xl tracking-tight">Canon EOS R5</h3>
                      <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">Professional DSLR</p>
                    </div>
                    <div className="text-right">
                      <p className="text-oprent-yellow font-black text-3xl">$45</p>
                      <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Per Day</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .rotate-y-12 { transform: rotateY(-10deg) rotateX(5deg); }
        
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInLeft {
          from { opacity: 0; transform: translateX(-40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) rotateY(-10deg); }
          50% { transform: translateY(-20px) rotateY(-5deg); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.2; }
        }

        .animate-fade-in-down { animation: fadeInDown 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in-left { animation: fadeInLeft 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in-up { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; opacity: 0; }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse-slow 8s infinite; }
        
        .delay-100 { animation-delay: 100ms; }
      `}</style>
    </div>
  );
};

export default Hero;
