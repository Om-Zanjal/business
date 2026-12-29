import React, { useEffect } from 'react';
import { X, Search, CalendarCheck, ShieldCheck, Wallet, Handshake, FileCheck } from 'lucide-react';
import { motion } from 'motion/react';

export type InfoModalType = 'how-it-works' | 'safety' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
  onStartListing: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ type, onClose, onStartListing }) => {
  useEffect(() => {
    if (!type) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = 'auto';
    };
  }, [type, onClose]);

  if (!type) return null;

  const isHowItWorks = type === 'how-it-works';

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
        className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        <div className="bg-oprent-purple px-6 py-5 sm:px-8 sm:py-6 flex items-center justify-between text-white">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">
              {isHowItWorks ? 'How Oprent Works' : 'Safety Center'}
            </h2>
            <p className="text-white/70 text-xs mt-0.5">
              {isHowItWorks
                ? 'Rent what you need, or earn from items sitting idle'
                : 'Checklist for safe peer-to-peer handovers'}
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 hover:bg-white/10 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-5">
          {isHowItWorks ? (
            <>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="w-10 h-10 rounded-xl bg-oprent-purple text-oprent-yellow flex items-center justify-center shrink-0">
                  <Search size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">1. Browse nearby listings</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Filter by category, city, or price to discover cameras, vehicles, tools, wedding attire, and more right in your neighborhood.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="w-10 h-10 rounded-xl bg-oprent-purple text-oprent-yellow flex items-center justify-center shrink-0">
                  <CalendarCheck size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">2. Choose days & confirm rental</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Select your rental duration, accept the clear rental terms, and coordinate pickup directly with the verified lender via phone.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="w-10 h-10 rounded-xl bg-oprent-purple text-oprent-yellow flex items-center justify-center shrink-0">
                  <Wallet size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">3. List items & earn in Financial Hub</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Every listing earns an instant ₹5 listing reward. Track gross earnings, platform fees, monthly/weekly totals, and withdraw anytime.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="w-10 h-10 rounded-xl bg-oprent-purple text-oprent-yellow flex items-center justify-center shrink-0">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">Verify identity at handover</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Always meet in a well-lit public location or verified shop address, and check a valid government ID before handing over high-value items.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="w-10 h-10 rounded-xl bg-oprent-purple text-oprent-yellow flex items-center justify-center shrink-0">
                  <FileCheck size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">Inspect condition with photos</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Take clear timestamped photos of the item together at both pickup and return so condition expectations stay transparent.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="w-10 h-10 rounded-xl bg-oprent-purple text-oprent-yellow flex items-center justify-center shrink-0">
                  <Handshake size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">Communicate extensions early</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    If you need to keep an item longer, call the lender at least 12 hours before return time to avoid late return disputes.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 sm:px-8 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-100 transition-colors"
          >
            Close
          </button>
          <button
            onClick={() => {
              onClose();
              onStartListing();
            }}
            className="px-5 py-2.5 rounded-xl bg-oprent-purple text-oprent-yellow text-xs font-bold hover:brightness-110 transition-all"
          >
            List an item
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default InfoModal;
