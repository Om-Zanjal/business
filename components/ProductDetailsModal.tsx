import React, { useState, useEffect, useRef } from 'react';
import {
  X, MapPin, Phone, CheckCircle2, ShieldCheck, Heart, Share2,
  Info, Check, FileText, Lock, ChevronLeft, ChevronRight,
  ZoomIn, ZoomOut, Maximize2, ImageOff, Calendar
} from 'lucide-react';
import { Product, Order, Language } from '../lib/types';
import { UI_STRINGS } from '../lib/translations';
import { getCurrencySymbol } from '../lib/constants';

interface ProductDetailsModalProps {
  product: Product | Order | null;
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: Language;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onConfirmRental: (product: Product, days: number) => void;
  onUpdateOrderStatus?: (orderId: string, status: 'completed' | 'cancelled') => void;
  onViewOrders?: () => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const TermsContent = () => (
  <div className="space-y-5 text-sm text-gray-600 leading-relaxed">
    <section>
      <h4 className="text-oprent-purple font-bold text-xs uppercase tracking-wider mb-1.5 flex items-center gap-2">
        <ShieldCheck size={14} /> 1. Rental Agreement
      </h4>
      <p>By renting this item, you agree to return it in the same condition as received. Any damages beyond normal wear and tear will be your financial responsibility.</p>
    </section>
    <section>
      <h4 className="text-oprent-purple font-bold text-xs uppercase tracking-wider mb-1.5 flex items-center gap-2">
        <Info size={14} /> 2. Pickup & Return
      </h4>
      <p>Pickup and return locations are coordinated directly with the lender. Please bring valid government-issued identification at pickup.</p>
    </section>
    <section>
      <h4 className="text-oprent-purple font-bold text-xs uppercase tracking-wider mb-1.5 flex items-center gap-2">
        <FileText size={14} /> 3. Late Fees
      </h4>
      <p>Late returns are subject to additional daily charges. Notify the lender at least 12 hours in advance if you need to extend your rental period.</p>
    </section>
    <section>
      <h4 className="text-oprent-purple font-bold text-xs uppercase tracking-wider mb-1.5 flex items-center gap-2">
        <Lock size={14} /> 4. Safety & Trust
      </h4>
      <p>Oprent is a community platform. Always inspect the item before taking possession and keep clear communication with the lender.</p>
    </section>
  </div>
);

const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  isOpen,
  onClose,
  currentLanguage,
  isWishlisted,
  onToggleWishlist,
  onConfirmRental,
  onUpdateOrderStatus,
  onViewOrders,
  onNotify,
}) => {
  const [days, setDays] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showTermsOverlay, setShowTermsOverlay] = useState(false);
  const [imgError, setImgError] = useState(false);

  const [zoomLevel, setZoomLevel] = useState(1);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const thumbnailScrollRef = useRef<HTMLDivElement>(null);
  const mainImageRef = useRef<HTMLDivElement>(null);
  const t = UI_STRINGS[currentLanguage];

  const productId = product?.id;

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setDays(1);
      setIsSuccess(false);
      setAgreedToTerms(false);
      setShowTermsOverlay(false);
      setActiveImageIndex(0);
      setZoomLevel(1);
      setImgError(false);

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          if (showTermsOverlay) setShowTermsOverlay(false);
          else onClose();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isOpen, productId, onClose, showTermsOverlay]);

  useEffect(() => {
    setImgError(false);
  }, [activeImageIndex]);

  useEffect(() => {
    if (thumbnailScrollRef.current) {
      const activeThumb = thumbnailScrollRef.current.children[activeImageIndex] as HTMLElement;
      if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [activeImageIndex]);

  if (!isOpen || !product) return null;

  const isOrder = 'orderId' in product;
  const order = isOrder ? (product as Order) : null;
  const currency = getCurrencySymbol(product.country);
  const productImages = product.images && product.images.length > 0 ? product.images : [product.imageUrl];
  const isAvailable = product.available !== false;

  const handleConfirm = () => {
    if (!agreedToTerms || !isAvailable) return;
    onConfirmRental(product, days);
    setIsSuccess(true);
  };

  const handleShare = async () => {
    const shareText = `Check out "${product.name}" on Oprent — ${currency}${product.price}/day in ${product.city || product.location}.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: shareText });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
        onNotify('Listing details copied to clipboard.', 'success');
        return;
      }
    } catch {
      // User cancelled share dialog
    }
    onNotify('Ready to share listing.', 'info');
  };

  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev + 1) % productImages.length);
    setZoomLevel(1);
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length);
    setZoomLevel(1);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (zoomLevel <= 1 || !mainImageRef.current) return;
    const { left, top, width, height } = mainImageRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-oprent-purple/60 backdrop-blur-sm">
        <div className="bg-white p-8 sm:p-10 rounded-3xl text-center shadow-2xl animate-scale-up max-w-sm w-full">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="text-green-600" size={32} strokeWidth={2.5} />
          </div>
          <h3 className="text-2xl font-extrabold mb-2 text-oprent-purple">{t.requestSent}</h3>
          <p className="text-gray-600 text-sm leading-relaxed mb-7">
            {t.requestDetails
              .replace('{days}', days.toString())
              .replace('{owner}', product.owner)
              .replace('{phone}', product.phone)}
          </p>
          <div className="space-y-2.5">
            <button
              onClick={() => {
                onViewOrders?.();
                setIsSuccess(false);
                onClose();
              }}
              className="w-full bg-oprent-purple text-oprent-yellow py-3 rounded-xl font-bold text-sm hover:brightness-110 transition-all"
            >
              {t.myOrders}
            </button>
            <button
              onClick={() => {
                setIsSuccess(false);
                onClose();
              }}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-bold text-sm hover:bg-gray-200 transition-all"
            >
              Continue browsing
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-2 sm:p-4">
      <div className="absolute inset-0 bg-oprent-purple/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-5xl rounded-3xl sm:rounded-[36px] overflow-hidden shadow-2xl animate-scale-up flex flex-col lg:flex-row h-[94vh] lg:h-[84vh]">
        {/* Terms Overlay */}
        {showTermsOverlay && (
          <div className="absolute inset-0 z-[100] bg-white flex flex-col">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-oprent-purple">{t.rentalTerms}</h3>
                <p className="text-xs text-gray-500">Oprent Marketplace Standard</p>
              </div>
              <button
                onClick={() => setShowTermsOverlay(false)}
                className="p-2 hover:bg-gray-100 text-gray-500 rounded-xl"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 p-6 sm:p-8 overflow-y-auto">
              <TermsContent />
            </div>
            <div className="p-5 border-t border-gray-100 bg-gray-50">
              <button
                onClick={() => {
                  setAgreedToTerms(true);
                  setShowTermsOverlay(false);
                }}
                className="w-full bg-oprent-purple text-oprent-yellow py-3.5 rounded-xl font-bold text-sm hover:brightness-110 transition-all"
              >
                I understand and accept
              </button>
            </div>
          </div>
        )}

        {/* Left Gallery */}
        <div className="lg:w-[56%] bg-gray-100 relative h-[42vh] lg:h-auto overflow-hidden group flex flex-col shrink-0">
          <div
            ref={mainImageRef}
            className="relative flex-1 flex items-center justify-center bg-gray-100 overflow-hidden cursor-crosshair"
            onMouseMove={handleMouseMove}
          >
            {imgError ? (
              <div className="flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                <ImageOff size={40} className="mb-2 opacity-60" />
                <p className="text-xs font-semibold">{product.name}</p>
              </div>
            ) : (
              <img
                src={productImages[activeImageIndex]}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-contain p-4 transition-transform duration-200 ease-out"
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                }}
                alt={product.name}
                key={activeImageIndex}
              />
            )}

            {/* Zoom Controls */}
            {!imgError && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/90 backdrop-blur px-2 py-1.5 rounded-xl shadow-md z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.stopPropagation(); setZoomLevel((p) => Math.max(p - 0.5, 1)); }}
                  className="p-1.5 hover:bg-gray-100 text-oprent-purple rounded-lg"
                  title="Zoom out"
                >
                  <ZoomOut size={16} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setZoomLevel(1); }}
                  className="px-2 py-1 hover:bg-gray-100 text-oprent-purple rounded-lg text-xs font-bold flex items-center gap-1 tabular-nums"
                  title="Reset zoom"
                >
                  <Maximize2 size={13} /> {Math.round(zoomLevel * 100)}%
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setZoomLevel((p) => Math.min(p + 0.5, 3)); }}
                  className="p-1.5 hover:bg-gray-100 text-oprent-purple rounded-lg"
                  title="Zoom in"
                >
                  <ZoomIn size={16} />
                </button>
              </div>
            )}

            {productImages.length > 1 && zoomLevel === 1 && (
              <>
                <button
                  onClick={prevImage}
                  aria-label="Previous image"
                  className="absolute left-3 p-2.5 bg-white/90 hover:bg-white text-oprent-purple rounded-full shadow-md z-10"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={nextImage}
                  aria-label="Next image"
                  className="absolute right-3 p-2.5 bg-white/90 hover:bg-white text-oprent-purple rounded-full shadow-md z-10"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 left-4 p-2 bg-white rounded-full lg:hidden shadow-md z-10"
            >
              <X size={18} />
            </button>

            <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
              {!isOrder && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWishlist(product.id);
                  }}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className="p-2.5 bg-white/95 backdrop-blur rounded-xl shadow-md hover:scale-105 active:scale-95 transition-all"
                >
                  <Heart
                    size={18}
                    className={isWishlisted ? 'text-red-500 fill-red-500' : 'text-gray-600'}
                  />
                </button>
              )}
              <button
                onClick={handleShare}
                aria-label="Share listing"
                className="p-2.5 bg-white/95 backdrop-blur rounded-xl shadow-md hover:scale-105 active:scale-95 transition-all text-gray-600"
              >
                <Share2 size={18} />
              </button>
            </div>
          </div>

          {productImages.length > 1 && (
            <div className="bg-white/80 backdrop-blur-sm p-3 border-t border-gray-200">
              <div ref={thumbnailScrollRef} className="flex gap-2.5 overflow-x-auto no-scrollbar px-1">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                      activeImageIndex === idx ? 'border-oprent-purple shadow-sm' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt={`Preview ${idx + 1}`} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Details & Booking Module */}
        <div className="lg:w-[44%] p-6 sm:p-8 flex flex-col overflow-y-auto">
          <div className="flex justify-between items-start gap-3 mb-2">
            <p className="text-xs font-bold text-gray-500">{product.category}</p>
            <button
              onClick={onClose}
              aria-label="Close"
              className="hidden lg:flex p-1.5 text-gray-400 hover:text-gray-900 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <h2 className="text-2xl font-extrabold text-gray-900 leading-tight mb-2">{product.name}</h2>

          <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-5">
            <MapPin size={14} className="text-oprent-purple shrink-0" />
            <span>
              {product.city}, {product.state}, {product.country}
            </span>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl mb-6">
            <div>
              <p className="text-xs text-gray-500 mb-0.5">{isOrder ? 'Order total' : t.pricePerDay}</p>
              <p className="text-oprent-purple font-extrabold text-2xl tabular-nums leading-none">
                {currency}
                {isOrder && order ? order.totalPaid.toLocaleString() : product.price.toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 mb-0.5">Status</p>
              {isOrder && order ? (
                <p className={`text-xs font-bold capitalize ${
                  order.status === 'cancelled' ? 'text-red-600' :
                  order.status === 'completed' ? 'text-oprent-purple' : 'text-green-700'
                }`}>
                  {order.status || 'Active'}
                </p>
              ) : (
                <p className={`text-xs font-bold ${isAvailable ? 'text-green-700' : 'text-red-600'}`}>
                  {isAvailable ? 'Available now' : 'Currently unavailable'}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-5 mb-6">
            <div>
              <h4 className="text-xs font-bold text-gray-900 mb-1.5">{t.itemDescription}</h4>
              <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
            </div>

            {product.detailedAddress && (
              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-1.5">{t.pickupLocation}</h4>
                <p className="text-gray-600 text-xs leading-relaxed flex items-start gap-2">
                  <MapPin size={14} className="text-oprent-purple mt-0.5 shrink-0" />
                  <span>{product.detailedAddress}</span>
                </p>
              </div>
            )}

            <div className="p-4 bg-gray-50 rounded-2xl space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-oprent-purple text-oprent-yellow rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0">
                  {product.owner[0]?.toUpperCase() || 'L'}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-gray-900 truncate">{product.owner}</p>
                  <p className="text-xs text-gray-500">Verified lender · {product.phone}</p>
                </div>
              </div>
              <a
                href={`tel:${product.phone}`}
                className="flex items-center justify-center gap-2 w-full bg-white border border-gray-200 text-oprent-purple py-2.5 rounded-xl font-bold text-xs hover:border-oprent-purple transition-colors"
              >
                <Phone size={14} /> {t.callLender}
              </a>
            </div>
          </div>

          {/* Booking / Order Actions */}
          <div className="mt-auto pt-5 border-t border-gray-100 space-y-4">
            {isOrder && order ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-gray-600 bg-gray-50 px-4 py-3 rounded-xl">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Calendar size={14} className="text-oprent-purple" />
                    Booked {new Date(order.orderDate).toLocaleDateString()}
                  </span>
                  <span className="font-bold text-gray-900 tabular-nums">{order.rentalDays} days · #{order.orderId.slice(-6)}</span>
                </div>
                {(order.status === 'active' || !order.status) && onUpdateOrderStatus && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => {
                        onUpdateOrderStatus(order.orderId, 'cancelled');
                        onClose();
                      }}
                      className="py-2.5 rounded-xl bg-red-50 text-red-700 font-bold text-xs hover:bg-red-100 transition-colors"
                    >
                      Cancel order
                    </button>
                    <button
                      onClick={() => {
                        onUpdateOrderStatus(order.orderId, 'completed');
                        onClose();
                      }}
                      className="py-2.5 rounded-xl bg-oprent-purple text-oprent-yellow font-bold text-xs hover:brightness-110 transition-colors"
                    >
                      Mark returned
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-gray-500">{t.totalEstimate}</p>
                    <p className="text-2xl font-extrabold text-oprent-purple tabular-nums">
                      {currency}
                      {(product.price * days).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-semibold text-gray-500">{t.totalDays}</span>
                    <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
                      <button
                        onClick={() => setDays(Math.max(1, days - 1))}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm font-bold text-base hover:bg-gray-50"
                      >
                        -
                      </button>
                      <span className="font-bold text-sm w-6 text-center tabular-nums">{days}</span>
                      <button
                        onClick={() => setDays(days + 1)}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm font-bold text-base hover:bg-gray-50"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer select-none bg-gray-50 p-3.5 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setAgreedToTerms(!agreedToTerms)}
                    className={`mt-0.5 w-5 h-5 shrink-0 rounded-md border flex items-center justify-center transition-colors ${
                      agreedToTerms ? 'bg-oprent-purple border-oprent-purple' : 'bg-white border-gray-300'
                    }`}
                  >
                    {agreedToTerms && <Check className="text-oprent-yellow" size={12} strokeWidth={4} />}
                  </button>
                  <span className="text-xs text-gray-600 leading-snug">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowTermsOverlay(true);
                      }}
                      className="text-oprent-purple font-bold hover:underline mr-1"
                    >
                      {t.rentalTerms}:
                    </button>
                    {t.agreedTerms}
                  </span>
                </label>

                <button
                  onClick={handleConfirm}
                  disabled={!agreedToTerms || !isAvailable}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                    agreedToTerms && isAvailable
                      ? 'bg-oprent-purple text-oprent-yellow hover:brightness-110 active:scale-[0.98] shadow-md'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isAvailable ? t.rentNow : 'Unavailable'}
                  <ShieldCheck size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsModal;
