import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  X, Upload, MapPin, Phone, Building2, Tag, Globe,
  ChevronDown, Check, User, Trash2, AlertCircle, ShieldCheck
} from 'lucide-react';
import { CATEGORIES, LOCATION_DATA, getCurrencySymbol } from '../lib/constants';
import { Language, Product, UserProfile } from '../lib/types';
import { UI_STRINGS } from '../lib/translations';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  currentLanguage: Language;
  user?: UserProfile | null;
}

interface SearchableSelectProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon?: React.ElementType;
  disabled?: boolean;
}

const SearchableSelect = ({ label, options, value, onChange, placeholder, icon: Icon, disabled = false }: SearchableSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm(value);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [value]);

  const filtered = options.filter((o) => o.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-1 relative" ref={containerRef}>
      <label className="text-xs font-semibold text-gray-700">{label}</label>
      <div className="relative">
        <div className={`relative flex items-center border rounded-xl ${disabled ? 'bg-gray-50 opacity-50 border-gray-200' : 'bg-white border-gray-200 focus-within:border-oprent-purple'} transition-colors`}>
          {Icon && <Icon className="absolute left-3 text-gray-400" size={15} />}
          <input
            type="text"
            className="w-full py-2.5 pl-9 pr-9 outline-none text-sm bg-transparent font-medium text-gray-800"
            placeholder={placeholder}
            value={searchTerm}
            disabled={disabled}
            onChange={(e) => { setSearchTerm(e.target.value); setIsOpen(true); }}
            onFocus={() => !disabled && setIsOpen(true)}
          />
          <ChevronDown className={`absolute right-3 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} size={15} />
        </div>
        {isOpen && !disabled && (
          <div className="absolute z-[70] mt-1.5 w-full bg-white border border-gray-200 rounded-xl shadow-xl max-h-52 overflow-y-auto py-1">
            {filtered.length > 0 ? filtered.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`w-full text-left px-4 py-2 text-sm hover:bg-oprent-purple hover:text-oprent-yellow transition-colors font-medium ${value === opt ? 'bg-gray-50 text-oprent-purple font-bold' : 'text-gray-700'}`}
                onClick={() => { onChange(opt); setSearchTerm(opt); setIsOpen(false); }}
              >
                {opt}
              </button>
            )) : (
              <div className="px-4 py-2 text-xs text-gray-400">No results found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const readFileAsCompressedDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(result); return; }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onAddProduct, currentLanguage, user }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    country: 'India',
    state: '',
    city: '',
    ownerName: user?.name || '',
    phone: user?.phone || '',
    detailedAddress: '',
  });

  const t = UI_STRINGS[currentLanguage];

  const countries = useMemo(() => Object.keys(LOCATION_DATA), []);
  const states = useMemo(() => (formData.country ? Object.keys(LOCATION_DATA[formData.country] || {}) : []), [formData.country]);
  const cities = useMemo(() => (formData.country && formData.state ? LOCATION_DATA[formData.country][formData.state] || [] : []), [formData.country, formData.state]);
  const currencySymbol = getCurrencySymbol(formData.country);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      if (user) {
        setFormData((prev) => ({
          ...prev,
          ownerName: prev.ownerName || user.name,
          phone: prev.phone || user.phone || '',
        }));
      }
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isOpen, user, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      price: '',
      description: '',
      country: 'India',
      state: '',
      city: '',
      ownerName: user?.name || '',
      phone: user?.phone || '',
      detailedAddress: '',
    });
    setSelectedImages([]);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.country || !formData.state || !formData.city) {
      setError('Please select a country, state, and city.');
      return;
    }
    const numericPrice = parseFloat(formData.price);
    if (!numericPrice || numericPrice <= 0) {
      setError('Please enter a valid daily rental price.');
      return;
    }
    if (selectedImages.length === 0) {
      setError('Please upload at least one photo of your item.');
      return;
    }

    onAddProduct({
      id: Date.now().toString(),
      name: formData.name.trim(),
      category: formData.category,
      price: numericPrice,
      imageUrl: selectedImages[0],
      images: selectedImages,
      location: `${formData.city}, ${formData.state}`,
      country: formData.country,
      state: formData.state,
      city: formData.city,
      owner: formData.ownerName.trim() || 'Private Lender',
      phone: formData.phone.trim(),
      detailedAddress: formData.detailedAddress.trim(),
      description: formData.description.trim(),
      isUserListing: true,
      available: true,
      createdAt: new Date().toISOString().split('T')[0],
    });
    resetForm();
    onClose();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsProcessingImages(true);
    setError(null);
    try {
      const remaining = 20 - selectedImages.length;
      const files = Array.from(e.target.files).slice(0, remaining);
      const dataUrls = await Promise.all(files.map(readFileAsCompressedDataUrl));
      setSelectedImages((prev) => [...prev, ...dataUrls].slice(0, 20));
    } catch {
      setError('Could not read one of the selected images.');
    } finally {
      setIsProcessingImages(false);
      e.target.value = '';
    }
  };

  const removeImage = (idx: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4">
      <div className="absolute inset-0 bg-oprent-purple/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-3xl rounded-3xl sm:rounded-[36px] overflow-hidden shadow-2xl animate-scale-up flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="bg-oprent-purple px-6 py-5 sm:px-8 sm:py-6 flex items-center justify-between text-white shrink-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2.5 tracking-tight">
              <Upload size={22} className="text-oprent-yellow" />
              {t.rentOut}
            </h2>
            <p className="text-white/70 text-xs mt-0.5">List your item and earn a ₹5 listing reward</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 hover:bg-white/10 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-7">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-900">Basic details</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">{t.productName}</label>
                <div className="relative">
                  <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="text"
                    className="w-full border border-gray-200 py-2.5 pl-9 pr-3 rounded-xl focus:border-oprent-purple outline-none font-medium text-sm"
                    placeholder="e.g. Professional DSLR Camera"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">{t.category}</label>
                <select
                  className="w-full border border-gray-200 py-2.5 px-3 rounded-xl focus:border-oprent-purple outline-none font-medium text-sm bg-white cursor-pointer"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">Description</label>
              <textarea
                className="w-full border border-gray-200 p-3.5 rounded-xl focus:border-oprent-purple outline-none font-medium text-sm min-h-[88px] resize-none"
                placeholder="Highlight condition, included accessories, and pickup notes..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Location & Pricing */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-gray-900">Location & pricing</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <SearchableSelect
                label="Country"
                options={countries}
                value={formData.country}
                onChange={(country) => setFormData({ ...formData, country, state: '', city: '' })}
                placeholder="Select country"
                icon={Globe}
              />
              <SearchableSelect
                label="State"
                options={states}
                value={formData.state}
                onChange={(state) => setFormData({ ...formData, state, city: '' })}
                placeholder="Select state"
                icon={MapPin}
                disabled={!formData.country}
              />
              <SearchableSelect
                label="City"
                options={cities}
                value={formData.city}
                onChange={(city) => setFormData({ ...formData, city })}
                placeholder="Select city"
                icon={Building2}
                disabled={!formData.state}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">{t.detailedAddress}</label>
                <input
                  type="text"
                  className="w-full border border-gray-200 py-2.5 px-3.5 rounded-xl focus:border-oprent-purple outline-none font-medium text-sm"
                  placeholder="Street, area, or landmark"
                  value={formData.detailedAddress}
                  onChange={(e) => setFormData({ ...formData, detailedAddress: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">{t.pricePerDay}</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-oprent-purple">{currencySymbol}</span>
                  <input
                    type="number"
                    min="1"
                    className="w-full border border-gray-200 py-2.5 pl-8 pr-3.5 rounded-xl focus:border-oprent-purple outline-none font-medium text-sm tabular-nums"
                    placeholder="500"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">Lender name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="text"
                    className="w-full border border-gray-200 py-2.5 pl-9 pr-3 rounded-xl focus:border-oprent-purple outline-none font-medium text-sm"
                    placeholder="Your shop or full name"
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700">Mobile number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="tel"
                    className="w-full border border-gray-200 py-2.5 pl-9 pr-3 rounded-xl focus:border-oprent-purple outline-none font-medium text-sm"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Photos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-900">Product photos</h3>
              <span className="text-xs font-semibold text-gray-500 tabular-nums">
                {selectedImages.length} / 20 uploaded
              </span>
            </div>

            <div
              onClick={() => selectedImages.length < 20 && !isProcessingImages && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-7 text-center transition-colors flex flex-col items-center justify-center gap-2 ${
                selectedImages.length < 20
                  ? 'border-gray-200 bg-gray-50 hover:border-oprent-purple cursor-pointer'
                  : 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                disabled={selectedImages.length >= 20}
              />
              <Upload size={24} className="text-oprent-purple" />
              <p className="font-bold text-gray-800 text-sm">
                {isProcessingImages ? 'Processing images...' : t.uploadPhotos}
              </p>
              <p className="text-xs text-gray-500">Upload clear photos from different angles (max 20).</p>
            </div>

            {selectedImages.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-1">
                {selectedImages.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-gray-200 bg-white">
                    <img src={img} className="w-full h-full object-cover" alt={`Upload preview ${idx + 1}`} />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeImage(idx); }}
                      aria-label="Remove image"
                      className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-lg opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                    {idx === 0 && (
                      <div className="absolute bottom-0 inset-x-0 bg-oprent-purple/85 text-oprent-yellow text-[10px] font-bold text-center py-0.5">
                        Cover
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2.5 border border-red-100">
              <AlertCircle size={16} className="shrink-0" />
              <p className="text-xs font-bold">{error}</p>
            </div>
          )}

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={isProcessingImages}
              className="w-full bg-oprent-purple text-oprent-yellow py-3.5 rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
            >
              {t.listForRent}
              <Check size={18} strokeWidth={3} />
            </button>
            <p className="text-center text-gray-400 text-xs flex items-center justify-center gap-1.5">
              <ShieldCheck className="text-oprent-purple" size={14} /> Saved automatically and awards ₹5 in your Financial Hub
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
