
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { X, MapPin, Globe, Building2, ChevronDown, Check, ShieldCheck, Map } from 'lucide-react';
import { LOCATION_DATA } from '../lib/constants';
import { Language } from '../lib/types';
import { UI_STRINGS } from '../lib/translations';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: Language;
  selectedLocation: {
    country: string;
    state: string;
    city: string;
  };
  onLocationChange: (location: { country: string; state: string; city: string }) => void;
}

interface CustomSelectProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon?: React.ElementType;
  disabled?: boolean;
}

const CustomSelect = ({ label, options, value, onChange, placeholder, icon: Icon, disabled = false }: CustomSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="space-y-2 relative" ref={containerRef}>
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between border-2 rounded-2xl py-3.5 px-4 transition-all duration-300 ${
            disabled ? 'bg-gray-50 opacity-40 cursor-not-allowed border-gray-100' : 
            isOpen ? 'border-oprent-purple bg-white shadow-lg' : 'bg-white border-gray-100 hover:border-oprent-purple/30'
          }`}
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon className={value ? "text-oprent-purple" : "text-gray-300"} size={18} strokeWidth={2.5} />}
            <span className={`text-sm font-bold ${value ? 'text-gray-900' : 'text-gray-400'}`}>
              {value || placeholder}
            </span>
          </div>
          <ChevronDown className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} size={16} strokeWidth={3} />
        </button>
        
        {isOpen && !disabled && (
          <div className="absolute z-[100] mt-2 w-full bg-white border-2 border-gray-100 rounded-[24px] shadow-2xl max-h-64 overflow-y-auto no-scrollbar py-3 animate-scale-up">
            {options.map((opt: string) => (
              <button 
                key={opt} 
                type="button" 
                className={`w-full text-left px-5 py-3.5 text-sm transition-all flex items-center justify-between group ${
                  value === opt ? 'bg-oprent-purple text-oprent-yellow' : 'text-gray-600 hover:bg-oprent-purple/5'
                }`}
                onClick={() => { onChange(opt); setIsOpen(false); }}
              >
                <span className="font-bold">{opt}</span>
                {value === opt && <Check size={16} strokeWidth={4} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const LocationModal: React.FC<LocationModalProps> = ({ isOpen, onClose, currentLanguage, selectedLocation, onLocationChange }) => {
  const [tempLocation, setTempLocation] = useState(selectedLocation);
  const t = UI_STRINGS[currentLanguage];

  const countries = useMemo(() => Object.keys(LOCATION_DATA), []);
  
  const states = useMemo(() => {
    if (!tempLocation.country) return [];
    const availableStates = Object.keys(LOCATION_DATA[tempLocation.country] || {});
    return [t.allStates, ...availableStates];
  }, [tempLocation.country, t.allStates]);

  const cities = useMemo(() => {
    // Show "All Cities" only if a specific state is selected (not empty and not "All States")
    if (!tempLocation.country || !tempLocation.state) return [];
    const availableCities = LOCATION_DATA[tempLocation.country][tempLocation.state] || [];
    return [t.allCities, ...availableCities];
  }, [tempLocation.country, tempLocation.state, t.allCities]);

  useEffect(() => {
    if (isOpen) {
      setTempLocation(prev => {
        if (JSON.stringify(prev) === JSON.stringify(selectedLocation)) return prev;
        return selectedLocation;
      });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
      return () => {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isOpen, selectedLocation, onClose]);

  if (!isOpen) return null;

  const handleApply = () => {
    onLocationChange(tempLocation);
    onClose();
  };

  const handleReset = () => {
    const reset = { country: '', state: '', city: '' };
    setTempLocation(reset);
    onLocationChange(reset);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-lg rounded-[48px] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.5)] animate-scale-up border border-white/20">
        
        {/* Header Area */}
        <div className="bg-oprent-purple p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-oprent-yellow/10 rounded-full -mr-16 -mt-16 blur-3xl animate-pulse"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                <MapPin size={24} className="text-oprent-yellow" strokeWidth={3} />
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight">{t.locationHub}</h2>
                <p className="text-oprent-yellow/60 text-[10px] font-black uppercase tracking-[0.2em]">{t.refineResults}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-all"><X size={24} /></button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8">
          <div className="space-y-6">
            <CustomSelect 
              label="Country"
              options={countries}
              value={tempLocation.country}
              onChange={(country: string) => setTempLocation({ country, state: '', city: '' })}
              placeholder="Select Country"
              icon={Globe}
            />
            <CustomSelect 
              label="State / Province"
              options={states}
              // Display localized "All States" if internal state is empty but country is set
              value={tempLocation.state || (tempLocation.country ? t.allStates : '')}
              onChange={(state: string) => {
                const isAll = state === t.allStates;
                setTempLocation({ ...tempLocation, state: isAll ? '' : state, city: '' });
              }}
              placeholder="Select State"
              icon={Map}
              disabled={!tempLocation.country}
            />
            <CustomSelect 
              label="City"
              options={cities}
              // Display localized "All Cities" if internal city is empty but state is set
              value={tempLocation.city || (tempLocation.state ? t.allCities : '')}
              onChange={(city: string) => {
                const isAll = city === t.allCities;
                setTempLocation({ ...tempLocation, city: isAll ? '' : city });
              }}
              placeholder="Select City"
              icon={Building2}
              disabled={!tempLocation.state}
            />
          </div>

          <div className="pt-4 flex flex-col gap-3">
            <button 
              onClick={handleApply}
              className="w-full bg-oprent-purple text-oprent-yellow py-5 rounded-[28px] font-black text-lg shadow-xl shadow-oprent-purple/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
            >
              {t.setRegion}
              <Check size={20} strokeWidth={4} />
            </button>
            <button 
              onClick={handleReset}
              className="w-full bg-gray-50 text-gray-400 py-4 rounded-[28px] font-black uppercase text-xs tracking-widest hover:bg-red-50 hover:text-red-500 transition-all"
            >
              {t.anywhere}
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="px-8 pb-8">
          <div className="p-4 bg-oprent-purple/5 rounded-[32px] border border-oprent-purple/10 flex items-center gap-4">
             <ShieldCheck size={20} className="text-oprent-purple" />
             <p className="text-[9px] font-bold text-gray-500 uppercase leading-tight tracking-wider">
               Switching locations will update the availability of peer-to-peer listings to your selected region.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
