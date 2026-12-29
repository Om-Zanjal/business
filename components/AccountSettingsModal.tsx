import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, MapPin, ShieldCheck, Check, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { Language, PayoutSettings, UserProfile } from '../lib/types';

interface AccountSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  currentLanguage: Language;
  payoutSettings: PayoutSettings;
  onSaveProfile: (profile: UserProfile) => void;
  onLanguageChange: (lang: Language) => void;
  onOpenPayouts: () => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const AccountSettingsModal: React.FC<AccountSettingsModalProps> = ({
  isOpen,
  onClose,
  user,
  currentLanguage,
  payoutSettings,
  onSaveProfile,
  onLanguageChange,
  onOpenPayouts,
  onNotify,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || '');
  const [bio, setBio] = useState(user?.bio || '');

  useEffect(() => {
    if (isOpen) {
      setName(user?.name || '');
      setEmail(user?.email || '');
      setPhone(user?.phone || '');
      setCity(user?.city || '');
      setBio(user?.bio || '');
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      onNotify('Name and email are required.', 'error');
      return;
    }
    onSaveProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      bio: bio.trim(),
    });
    onNotify('Account settings saved.', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-oprent-purple/50 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="bg-oprent-purple px-6 py-5 sm:px-8 sm:py-6 flex items-center justify-between text-white shrink-0">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">Account Settings</h2>
            <p className="text-white/70 text-xs mt-0.5">Manage your profile, language, and payout link</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Account Settings"
            className="p-2 hover:bg-white/10 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">Full name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full border border-gray-200 rounded-xl py-2.5 pl-10 pr-3 text-sm font-medium focus:outline-none focus:border-oprent-purple"
                  required
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-gray-200 rounded-xl py-2.5 pl-10 pr-3 text-sm font-medium focus:outline-none focus:border-oprent-purple"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">Phone number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full border border-gray-200 rounded-xl py-2.5 pl-10 pr-3 text-sm font-medium focus:outline-none focus:border-oprent-purple"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">Default city</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                  className="w-full border border-gray-200 rounded-xl py-2.5 pl-10 pr-3 text-sm font-medium focus:outline-none focus:border-oprent-purple"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-700">About your rental shop</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              placeholder="Optional note shown to renters..."
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-oprent-purple resize-none"
            />
          </div>

          <div className="pt-2 border-t border-gray-100 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Globe size={16} className="text-oprent-purple" />
                <div>
                  <p className="text-xs font-bold text-gray-900">Preferred language</p>
                  <p className="text-xs text-gray-500">Applies across menus and labels</p>
                </div>
              </div>
              <select
                value={currentLanguage}
                onChange={(e) => onLanguageChange(e.target.value as Language)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none focus:border-oprent-purple bg-white"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="es">Español</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-4 bg-gray-50 rounded-2xl p-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck size={18} className="text-oprent-purple shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-900">Payout method</p>
                  <p className="text-xs text-gray-500 truncate">
                    {payoutSettings.bankName} **** {payoutSettings.accountLast4} · {payoutSettings.upiId || 'No UPI'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPayouts();
                }}
                className="text-xs font-bold text-oprent-purple hover:underline whitespace-nowrap shrink-0"
              >
                Manage
              </button>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-oprent-purple text-oprent-yellow text-xs font-bold hover:brightness-110 transition-all flex items-center gap-1.5"
            >
              <Check size={15} /> Save changes
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default AccountSettingsModal;
