import React, { useState, useEffect, useRef } from 'react';
import {
  Search, Plus, Menu, UserCircle, X,
  ShoppingBag, Heart, Wallet, Package, Settings, LogOut, Home,
  Gift, Truck, ShieldCheck, Globe, ChevronDown, MapPin
} from 'lucide-react';
import { Language, UserProfile } from '../lib/types';
import { UI_STRINGS } from '../lib/translations';
import Logo from './Logo';

interface NavbarProps {
  onUploadClick: () => void;
  onAuthClick: (mode: 'login' | 'register') => void;
  onWishlistClick: () => void;
  onOrdersClick: () => void;
  onEarningsClick: () => void;
  onListingsClick: () => void;
  onAccountClick: () => void;
  onHomeClick: () => void;
  onLocationClick: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  selectedLocation: {
    country: string;
    state: string;
    city: string;
  };
  user?: UserProfile | null;
  onLogout?: () => void;
  counts: {
    wishlist: number;
    orders: number;
    listings: number;
  };
}

const PromoItems = () => (
  <>
    <div className="flex items-center gap-2 shrink-0">
      <Gift className="text-oprent-yellow" size={14} />
      <span className="text-white text-[10px] font-semibold tracking-wide">
        Listing Reward: <span className="text-oprent-yellow font-bold">Earn ₹5 for every item listed</span>
      </span>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      <Truck className="text-oprent-yellow" size={14} />
      <span className="text-white/80 text-[10px] font-semibold tracking-wide">
        Local pickup &amp; verified handovers
      </span>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      <ShieldCheck className="text-green-400" size={14} />
      <span className="text-white/80 text-[10px] font-semibold tracking-wide">
        Peer-to-peer marketplace protection
      </span>
    </div>
  </>
);

const Navbar: React.FC<NavbarProps> = ({
  onUploadClick,
  onAuthClick,
  onWishlistClick,
  onOrdersClick,
  onEarningsClick,
  onListingsClick,
  onAccountClick,
  onHomeClick,
  onLocationClick,
  searchTerm,
  setSearchTerm,
  currentLanguage,
  onLanguageChange,
  selectedLocation,
  user,
  onLogout,
  counts,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const t = UI_STRINGS[currentLanguage];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  type MenuEntry =
    | { divider: true }
    | {
        icon: React.ReactNode;
        label: string;
        action: () => void;
        danger?: boolean;
        count?: number;
      };

  const UserMenuItems: MenuEntry[] = [
    { icon: <Home size={17} />, label: t.home, action: onHomeClick },
    { divider: true },
    { icon: <ShoppingBag size={17} />, label: t.myOrders || 'My Orders', action: onOrdersClick, count: counts.orders },
    { icon: <Heart size={17} />, label: t.myWishlist || 'My Wishlist', action: onWishlistClick, count: counts.wishlist },
    { icon: <Wallet size={17} />, label: t.myEarnings || 'My Earnings', action: onEarningsClick },
    { icon: <Package size={17} />, label: t.myListings || 'My Listings', action: onListingsClick, count: counts.listings },
    { divider: true },
    { icon: <Settings size={17} />, label: t.account || 'Account Settings', action: onAccountClick },
    {
      icon: <LogOut size={17} />,
      label: t.logout || 'Logout',
      danger: true,
      action: () => onLogout?.(),
    },
  ];

  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'es', label: 'Español' },
  ];

  const locationText = selectedLocation.city
    ? `${selectedLocation.city}, ${selectedLocation.state}`
    : selectedLocation.state
    ? `${selectedLocation.state}, ${selectedLocation.country}`
    : selectedLocation.country
    ? `${t.allStates}, ${selectedLocation.country}`
    : t.anywhere;

  return (
    <header className="sticky top-0 z-50">
      {/* Main Top Nav */}
      <nav className="bg-oprent-purple px-4 md:px-8 py-2.5 shadow-lg flex items-center justify-between gap-4 border-b border-white/10">
        <div className="flex items-center gap-2 md:gap-5 shrink-0">
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              aria-label="Open menu"
              className="text-white hover:text-oprent-yellow p-2 hover:bg-white/10 rounded-xl transition-colors active:scale-95"
            >
              <Menu size={22} strokeWidth={2.5} />
            </button>
            {isUserMenuOpen && (
              <div className="absolute top-full left-0 mt-2.5 w-64 bg-white rounded-2xl shadow-2xl py-3 z-[60] border border-gray-100 animate-scale-up overflow-hidden">
                <div className="px-5 py-3 border-b border-gray-100 mb-1.5">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    {user ? 'Active Session' : 'User'}
                  </p>
                  <p className="text-oprent-purple font-black text-lg truncate">
                    {user ? user.name : 'Guest User'}
                  </p>
                </div>
                <div className="px-2 space-y-0.5">
                  {UserMenuItems.map((item, idx) => {
                    if ('divider' in item) {
                      return <div key={idx} className="h-px bg-gray-100 my-1.5 mx-3" />;
                    }
                    return (
                      <button
                        key={idx}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                          item.danger
                            ? 'hover:bg-red-50 text-red-600'
                            : 'hover:bg-oprent-purple/5 text-gray-700'
                        }`}
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          item.action();
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={item.danger ? 'text-red-500' : 'text-oprent-purple'}>
                            {item.icon}
                          </span>
                          <span className="font-semibold text-sm truncate">{item.label}</span>
                        </div>
                        {typeof item.count === 'number' && item.count > 0 && (
                          <span className="text-xs font-bold text-gray-400 tabular-nums shrink-0">
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onHomeClick}
            aria-label="Go to Oprent home"
            className="flex items-center cursor-pointer shrink-0 select-none transition-transform active:scale-95"
          >
            <Logo className="h-9 sm:h-11 w-auto" />
          </button>
        </div>

        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-oprent-yellow pointer-events-none" size={15} />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            className="w-full bg-white/10 text-white placeholder:text-white/50 border border-white/10 rounded-xl py-2 pl-10 pr-9 focus:outline-none focus:border-oprent-yellow/60 transition-colors text-xs font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Desktop Location Selector */}
        <button
          onClick={onLocationClick}
          className="hidden lg:flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-2 rounded-xl transition-colors active:scale-95 text-left max-w-[190px] shrink-0"
        >
          <MapPin size={15} className="text-oprent-yellow shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] font-medium text-white/60 leading-none mb-0.5">{t.currentLocation}</p>
            <p className="text-white font-bold text-xs truncate leading-none">{locationText}</p>
          </div>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="relative" ref={langMenuRef}>
            <button
              onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              aria-label="Select language"
              className="flex items-center gap-1 text-white bg-white/5 hover:bg-white/10 px-2.5 py-2 rounded-xl border border-white/10 transition-colors"
            >
              <Globe size={16} className="text-oprent-yellow" />
              <ChevronDown size={12} className={`hidden sm:block transition-transform ${isLangMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {isLangMenuOpen && (
              <div className="absolute top-full right-0 mt-2 w-36 bg-white rounded-xl shadow-2xl py-1.5 z-[60] border border-gray-100 animate-scale-up">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    className={`w-full text-left px-4 py-2 transition-colors hover:bg-oprent-purple/5 text-sm font-semibold ${
                      currentLanguage === lang.code ? 'text-oprent-purple font-bold' : 'text-gray-600'
                    }`}
                    onClick={() => {
                      onLanguageChange(lang.code);
                      setIsLangMenuOpen(false);
                    }}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={onUploadClick}
            className="bg-oprent-yellow text-oprent-purple p-2 sm:px-4 sm:py-2 rounded-xl font-extrabold flex items-center gap-1.5 hover:brightness-95 transition-all active:scale-95 text-xs whitespace-nowrap shrink-0"
          >
            <Plus size={16} strokeWidth={3} />
            <span className="hidden sm:inline">{t.rentOut}</span>
          </button>

          <button
            onClick={() => (user ? setIsUserMenuOpen(true) : onAuthClick('login'))}
            className="flex items-center gap-2.5 px-2 sm:px-3 py-1.5 hover:bg-white/10 rounded-xl transition-all group border border-transparent hover:border-white/10 shrink-0"
          >
            {user ? (
              <div className="w-8 h-8 rounded-full bg-oprent-yellow flex items-center justify-center font-black text-oprent-purple text-xs">
                {user.name[0]?.toUpperCase() || 'U'}
              </div>
            ) : (
              <UserCircle size={28} className="text-white group-hover:text-oprent-yellow transition-colors" />
            )}
            <div className="text-left leading-tight hidden md:block">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1 whitespace-nowrap">
                {user ? 'Logged In' : t.loginRegister?.split('/')[0] || 'Hello, Sign In'}
              </p>
              <p className="text-white font-black text-xs group-hover:text-oprent-yellow whitespace-nowrap leading-none max-w-[120px] truncate">
                {user ? user.name : t.loginRegister || 'Login / Register'}
              </p>
            </div>
          </button>
        </div>
      </nav>

      {/* Mobile Search & Location Row */}
      <div className="md:hidden bg-oprent-purple px-4 py-2.5 border-b border-white/10 flex gap-2 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-oprent-yellow pointer-events-none" size={14} />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            className="w-full bg-white/10 text-white placeholder:text-white/50 border border-white/10 rounded-xl py-2 pl-9 pr-8 focus:outline-none focus:border-oprent-yellow/60 text-xs font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/70"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <button
          onClick={onLocationClick}
          aria-label="Change location"
          className="bg-white/10 border border-white/10 rounded-xl px-2.5 py-2 flex items-center gap-1 text-oprent-yellow text-xs font-bold whitespace-nowrap shrink-0"
        >
          <MapPin size={14} />
          <span className="max-w-[78px] truncate text-white">{selectedLocation.city || selectedLocation.state || selectedLocation.country || 'All'}</span>
        </button>
      </div>

      {/* Promo Bar */}
      <div className="bg-[#1a0224] border-b border-white/10 py-1.5 overflow-hidden relative">
        <div className="max-w-7xl mx-auto">
          <div className="hidden lg:flex items-center justify-between gap-8 px-8">
            <PromoItems />
          </div>
          <div className="lg:hidden flex">
            <div className="flex items-center gap-10 px-4 animate-marquee whitespace-nowrap">
              <PromoItems />
              <PromoItems />
              <PromoItems />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
