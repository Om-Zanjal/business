import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import CategorySection from './components/CategorySection';
import ProductGrid from './components/ProductGrid';
import UploadModal from './components/UploadModal';
import AuthModal from './components/AuthModal';
import ProductDetailsModal from './components/ProductDetailsModal';
import LocationModal from './components/LocationModal';
import EarningsModal from './components/EarningsModal';
import AccountSettingsModal from './components/AccountSettingsModal';
import InfoModal, { InfoModalType } from './components/InfoModal';
import ToastContainer from './components/Toast';
import Logo from './components/Logo';
import {
  MOCK_PRODUCTS,
  MOCK_TRANSACTIONS,
  MOCK_ACTIVE_RENTALS,
  DEFAULT_PAYOUT_SETTINGS,
  CATEGORIES,
  matchesCategory,
} from './lib/constants';
import {
  Product,
  Order,
  Language,
  Transaction,
  ActiveRental,
  PayoutSettings,
  UserProfile,
  ToastMessage,
} from './lib/types';
import { UI_STRINGS } from './lib/translations';
import { ArrowUpDown, MapPin, Plus, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';

const safeLoadJSON = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const getCurrentMonthKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}`;
};

const getCurrentWeekKey = () => {
  const d = new Date();
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${weekNo}`;
};

const App: React.FC = () => {
  // User-created listings persisted separately so MOCK_PRODUCTS always have fresh bundled images
  const [userListings, setUserListings] = useState<Product[]>(() =>
    safeLoadJSON<Product[]>('oprent_user_listings', [])
  );
  const [hiddenMockIds, setHiddenMockIds] = useState<string[]>(() =>
    safeLoadJSON<string[]>('oprent_hidden_mock_ids', [])
  );
  const [mockOverrides, setMockOverrides] = useState<Record<string, Partial<Product>>>(() =>
    safeLoadJSON<Record<string, Partial<Product>>>('oprent_mock_overrides', {})
  );

  const products = useMemo(() => {
    const activeMocks = MOCK_PRODUCTS.filter((p) => !hiddenMockIds.includes(p.id)).map((p) => ({
      ...p,
      ...(mockOverrides[p.id] || {}),
    }));
    return [...userListings, ...activeMocks];
  }, [userListings, hiddenMockIds, mockOverrides]);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentLanguage, setCurrentLanguage] = useState<Language>(() =>
    safeLoadJSON<Language>('oprent_language', 'en')
  );
  const [currentView, setCurrentView] = useState<'home' | 'wishlist' | 'orders' | 'listings'>('home');

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isEarningsOpen, setIsEarningsOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [infoModalType, setInfoModalType] = useState<InfoModalType>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [selectedProduct, setSelectedProduct] = useState<Product | Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Persistent domain state
  const [user, setUser] = useState<UserProfile | null>(() =>
    safeLoadJSON<UserProfile | null>('oprent_user', null)
  );
  const [selectedLocation, setSelectedLocation] = useState({
    country: '',
    state: '',
    city: '',
  });
  const [wishlist, setWishlist] = useState<string[]>(() =>
    safeLoadJSON<string[]>('oprent_wishlist', [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    safeLoadJSON<Order[]>('oprent_orders', [])
  );
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('oprent_transactions');
    if (saved !== null) {
      try {
        return JSON.parse(saved) as Transaction[];
      } catch {
        return MOCK_TRANSACTIONS;
      }
    }
    return MOCK_TRANSACTIONS;
  });
  const [activeRentals, setActiveRentals] = useState<ActiveRental[]>(() =>
    safeLoadJSON<ActiveRental[]>('oprent_active_rentals', MOCK_ACTIVE_RENTALS)
  );
  const [payoutSettings, setPayoutSettings] = useState<PayoutSettings>(() =>
    safeLoadJSON<PayoutSettings>('oprent_payout_settings', DEFAULT_PAYOUT_SETTINGS)
  );

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(() =>
    localStorage.getItem('oprent_newsletter') === 'true'
  );

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const t = UI_STRINGS[currentLanguage];

  // Track month/week rollover metadata automatically
  useEffect(() => {
    localStorage.setItem('oprent_last_month_key', getCurrentMonthKey());
    localStorage.setItem('oprent_last_week_key', getCurrentWeekKey());
  }, []);

  useEffect(() => {
    document.documentElement.style.scrollPaddingTop = '150px';
  }, []);

  useEffect(() => {
    localStorage.setItem('oprent_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('oprent_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('oprent_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('oprent_active_rentals', JSON.stringify(activeRentals));
  }, [activeRentals]);

  useEffect(() => {
    localStorage.setItem('oprent_payout_settings', JSON.stringify(payoutSettings));
  }, [payoutSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('oprent_user_listings', JSON.stringify(userListings));
    } catch {
      notify('Storage limit reached — try uploading smaller photos.', 'error');
    }
  }, [userListings, notify]);

  useEffect(() => {
    localStorage.setItem('oprent_hidden_mock_ids', JSON.stringify(hiddenMockIds));
  }, [hiddenMockIds]);

  useEffect(() => {
    localStorage.setItem('oprent_mock_overrides', JSON.stringify(mockOverrides));
  }, [mockOverrides]);

  useEffect(() => {
    localStorage.setItem('oprent_language', JSON.stringify(currentLanguage));
  }, [currentLanguage]);

  const handleAuthSuccess = (userData: UserProfile) => {
    setUser(userData);
    localStorage.setItem('oprent_user', JSON.stringify(userData));
    notify(`Welcome, ${userData.name}!`, 'success');
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem('oprent_user', JSON.stringify(profile));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('oprent_user');
    setCurrentView('home');
    notify('You have been signed out.', 'info');
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      notify(exists ? 'Removed from wishlist.' : 'Saved to your wishlist.', 'info');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleConfirmRental = (product: Product, days: number) => {
    const newOrder: Order = {
      ...product,
      orderId: `ORD-${Date.now()}`,
      orderDate: new Date().toISOString(),
      rentalDays: days,
      totalPaid: product.price * days,
      status: 'active',
    };
    setOrders((prev) => [newOrder, ...prev]);
    notify(`Rental confirmed for ${product.name} (${days}d).`, 'success');
  };

  const handleUpdateOrderStatus = (orderId: string, status: 'completed' | 'cancelled') => {
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, status } : o)));
    notify(
      status === 'completed' ? 'Order marked as returned.' : 'Order cancelled.',
      status === 'completed' ? 'success' : 'info'
    );
  };

  const handleAddProduct = (newProduct: Product) => {
    setUserListings((prev) => [newProduct, ...prev]);
    // Credit instant ₹5 listing reward into Financial Hub
    const rewardTx: Transaction = {
      id: `tx-reward-${Date.now()}`,
      type: 'reward',
      amount: 5,
      commission: 0,
      netAmount: 5,
      status: 'completed',
      date: new Date().toISOString().split('T')[0],
      item: `Listing Reward: ${newProduct.name}`,
      category: 'Rewards',
    };
    setTransactions((prev) => [rewardTx, ...prev]);
    setSelectedCategory('all');
    setSearchTerm('');
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(`"${newProduct.name}" listed! ₹5 reward credited to Financial Hub.`, 'success');
  };

  const handleDeleteListing = (id: string) => {
    const isUser = userListings.some((p) => p.id === id);
    if (isUser) {
      setUserListings((prev) => prev.filter((p) => p.id !== id));
    } else {
      setHiddenMockIds((prev) => [...prev, id]);
    }
    notify('Listing removed.', 'info');
  };

  const handleToggleAvailability = (id: string) => {
    const isUser = userListings.some((p) => p.id === id);
    if (isUser) {
      setUserListings((prev) =>
        prev.map((p) => (p.id === id ? { ...p, available: p.available === false ? true : false } : p))
      );
    } else {
      setMockOverrides((prev) => {
        const current = prev[id]?.available !== false;
        return { ...prev, [id]: { ...(prev[id] || {}), available: !current } };
      });
    }
    notify('Listing availability updated.', 'info');
  };

  // Financial Hub handlers
  const handleAddTransaction = (tx: Transaction) => {
    setTransactions((prev) => [tx, ...prev]);
  };

  const handleUpdateTransactionStatus = (id: string, status: Transaction['status']) => {
    setTransactions((prev) => prev.map((tx) => (tx.id === id ? { ...tx, status } : tx)));
  };

  const handleCompleteActiveRental = (rentalId: string) => {
    const target = activeRentals.find((r) => r.id === rentalId);
    if (!target) return;
    const gross = target.dailyRate * target.days;
    const commission = gross - target.expectedEarnings;
    setTransactions((prev) => [
      {
        id: `tx-ar-${Date.now()}`,
        type: 'rental',
        amount: gross,
        commission: Math.max(0, commission),
        netAmount: target.expectedEarnings,
        status: 'completed',
        date: new Date().toISOString().split('T')[0],
        item: target.item,
        category: target.category,
      },
      ...prev,
    ]);
    setActiveRentals((prev) => prev.filter((r) => r.id !== rentalId));
  };

  const handleResetAllEarnings = () => {
    setTransactions([]);
  };

  const handleRestoreDemoData = () => {
    setTransactions(MOCK_TRANSACTIONS);
    setActiveRentals(MOCK_ACTIVE_RENTALS);
    notify('Sample earnings data restored.', 'success');
  };

  const handleNewsletterJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      notify('Please enter a valid email address.', 'error');
      return;
    }
    setIsSubscribed(true);
    localStorage.setItem('oprent_newsletter', 'true');
    setNewsletterEmail('');
    notify('Subscribed! You will receive Oprent updates.', 'success');
  };

  const filteredProducts = useMemo(() => {
    let result: (Product | Order)[] =
      currentView === 'orders'
        ? [...orders]
        : currentView === 'listings'
        ? [...userListings]
        : [...products];

    if (currentView === 'wishlist') {
      result = result.filter((p) => wishlist.includes(p.id));
    }

    if (currentView === 'home' || currentView === 'wishlist') {
      if (selectedLocation.country) {
        result = result.filter((p) => p.country === selectedLocation.country);
      }
      if (selectedLocation.state && selectedLocation.state !== t.allStates) {
        result = result.filter((p) => p.state === selectedLocation.state);
      }
      if (selectedLocation.city && selectedLocation.city !== t.allCities) {
        result = result.filter((p) => p.city === selectedLocation.city);
      }

      result = result.filter((product) => {
        const matchesCat = matchesCategory(product.category, selectedCategory);
        const search = searchTerm.toLowerCase().trim();
        const matchesSearch =
          !search ||
          product.name.toLowerCase().includes(search) ||
          product.description.toLowerCase().includes(search) ||
          product.category.toLowerCase().includes(search) ||
          (product.city && product.city.toLowerCase().includes(search));

        return matchesCat && matchesSearch;
      });
    }

    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'nearby':
        result.sort((a, b) => (a.city || '').localeCompare(b.city || ''));
        break;
      case 'newest':
      default:
        if (currentView === 'orders') {
          result.sort(
            (a, b) =>
              new Date((b as Order).orderDate).getTime() -
              new Date((a as Order).orderDate).getTime()
          );
        } else {
          result.sort((a, b) => (parseInt(b.id) || 0) - (parseInt(a.id) || 0));
        }
        break;
    }

    return result;
  }, [
    products,
    orders,
    userListings,
    selectedCategory,
    searchTerm,
    sortBy,
    currentView,
    wishlist,
    selectedLocation,
    t.allStates,
    t.allCities,
  ]);

  const activeCategoryLabel =
    selectedCategory === 'all'
      ? t.freshListings
      : CATEGORIES.find((c) => c.id === selectedCategory)?.name || selectedCategory;

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    searchTerm.trim() !== '' ||
    selectedLocation.country !== '';

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSearchTerm('');
    setSelectedLocation({ country: '', state: '', city: '' });
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTopListings = () => {
    const el = document.getElementById('category-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDetails = (product: Product | Order) => {
    setSelectedProduct(product);
    setIsDetailsOpen(true);
  };

  const handleCategoryJump = (categoryId: string) => {
    setCurrentView('home');
    setSelectedCategory(categoryId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 selection:bg-oprent-yellow selection:text-oprent-purple">
      <Navbar
        onUploadClick={() => setIsUploadOpen(true)}
        onAuthClick={(mode = 'login') => {
          setAuthMode(mode);
          setIsAuthOpen(true);
        }}
        onWishlistClick={() => {
          setCurrentView('wishlist');
          setSelectedCategory('all');
          scrollToTopListings();
        }}
        onOrdersClick={() => {
          setCurrentView('orders');
          scrollToTopListings();
        }}
        onEarningsClick={() => setIsEarningsOpen(true)}
        onListingsClick={() => {
          setCurrentView('listings');
          scrollToTopListings();
        }}
        onAccountClick={() => setIsAccountOpen(true)}
        onHomeClick={resetAllFilters}
        onLocationClick={() => setIsLocationOpen(true)}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        selectedLocation={selectedLocation}
        user={user}
        onLogout={handleLogout}
        counts={{
          wishlist: wishlist.length,
          orders: orders.length,
          listings: userListings.length,
        }}
      />

      <main className="flex-grow">
        <div id="category-section" className="scroll-mt-40 md:scroll-mt-24">
          {currentView === 'home' && (
            <CategorySection
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              currentLanguage={currentLanguage}
            />
          )}
        </div>

        <div className="py-7 md:py-10">
          <div className="max-w-7xl mx-auto px-4 md:px-8 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
                  {currentView === 'wishlist'
                    ? t.myWishlist
                    : currentView === 'orders'
                    ? t.myOrders
                    : currentView === 'listings'
                    ? t.myListings
                    : activeCategoryLabel}
                </h1>
                {currentView !== 'home' && (
                  <button
                    onClick={() => setCurrentView('home')}
                    className="text-xs font-bold text-oprent-purple hover:underline"
                  >
                    Back to browse
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
                <span className="tabular-nums font-medium">
                  {t.showingItems.replace('{count}', filteredProducts.length.toString())}
                </span>
                {selectedLocation.country && currentView !== 'orders' && currentView !== 'listings' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-oprent-purple">
                      <MapPin size={12} />
                      {selectedLocation.city || selectedLocation.state || selectedLocation.country}
                    </span>
                  </>
                )}
                {hasActiveFilters && currentView === 'home' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      onClick={resetAllFilters}
                      className="inline-flex items-center gap-1 text-red-600 font-semibold hover:underline"
                    >
                      <X size={12} /> Clear filters
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              {currentView === 'listings' && (
                <button
                  onClick={() => setIsUploadOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-oprent-purple text-oprent-yellow rounded-xl text-xs font-bold hover:brightness-110 transition-all whitespace-nowrap"
                >
                  <Plus size={14} strokeWidth={3} /> New listing
                </button>
              )}
              <div className="flex items-center bg-white border border-gray-200 rounded-xl px-3 py-1.5 shadow-sm">
                <ArrowUpDown size={13} className="text-oprent-purple mr-2 shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label={t.sortBy}
                  className="bg-transparent border-none text-xs font-bold text-gray-700 focus:ring-0 outline-none cursor-pointer pr-2"
                >
                  <option value="newest">{t.newest}</option>
                  <option value="price-low">{t.priceLow}</option>
                  <option value="price-high">{t.priceHigh}</option>
                  <option value="nearby">{t.nearby}</option>
                </select>
              </div>
            </div>
          </div>

          <ProductGrid
            products={filteredProducts}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onRentClick={handleOpenDetails}
            onResetFilters={resetAllFilters}
            viewMode={currentView}
            onDeleteListing={handleDeleteListing}
            onToggleAvailability={handleToggleAvailability}
            onStartListing={() => setIsUploadOpen(true)}
          />
        </div>
      </main>

      <footer id="footer-section" className="bg-oprent-purple text-white py-14 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Logo className="h-12 w-auto" />
            <p className="text-white/80 text-sm font-medium">"{t.slogan}"</p>
            <p className="text-white/60 text-xs leading-relaxed max-w-xs">{t.footerText}</p>
          </div>

          <div>
            <h4 className="text-oprent-yellow font-bold mb-4 text-xs uppercase tracking-wider">
              {t.quickLinks}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  onClick={() => setInfoModalType('how-it-works')}
                  className="hover:text-oprent-yellow transition-colors"
                >
                  {t.howItWorks}
                </button>
              </li>
              <li>
                <button
                  onClick={() => setInfoModalType('safety')}
                  className="hover:text-oprent-yellow transition-colors"
                >
                  Safety Center
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsEarningsOpen(true)}
                  className="hover:text-oprent-yellow transition-colors"
                >
                  Financial Hub
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-oprent-yellow font-bold mb-4 text-xs uppercase tracking-wider">
              Top Categories
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  onClick={() => handleCategoryJump('electronics')}
                  className="hover:text-oprent-yellow transition-colors"
                >
                  Electronics
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryJump('vehicles')}
                  className="hover:text-oprent-yellow transition-colors"
                >
                  Vehicles
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryJump('wedding')}
                  className="hover:text-oprent-yellow transition-colors"
                >
                  Wedding Accessories
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryJump('tools')}
                  className="hover:text-oprent-yellow transition-colors"
                >
                  Tools &amp; Construction
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-oprent-yellow font-bold mb-4 text-xs uppercase tracking-wider">
              {t.stayUpdated}
            </h4>
            {isSubscribed ? (
              <p className="text-sm text-oprent-yellow font-semibold">
                Thanks for subscribing to Oprent updates.
              </p>
            ) : (
              <form onSubmit={handleNewsletterJoin} className="flex gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your email"
                  required
                  className="bg-white/10 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/50 flex-1 min-w-0 focus:outline-none focus:border-oprent-yellow"
                />
                <button
                  type="submit"
                  className="bg-oprent-yellow text-oprent-purple font-bold px-4 py-2.5 rounded-xl text-sm hover:brightness-95 active:scale-95 transition-all whitespace-nowrap"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-white/10 text-center text-white/50 text-xs">
          &copy; {new Date().getFullYear()} Oprent Marketplace
        </div>
      </footer>

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddProduct={handleAddProduct}
        currentLanguage={currentLanguage}
        user={user}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
      />

      <ProductDetailsModal
        isOpen={isDetailsOpen}
        product={selectedProduct}
        onClose={() => setIsDetailsOpen(false)}
        currentLanguage={currentLanguage}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onToggleWishlist={toggleWishlist}
        onConfirmRental={handleConfirmRental}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onViewOrders={() => {
          setCurrentView('orders');
          scrollToTopListings();
        }}
        onNotify={notify}
      />

      <LocationModal
        isOpen={isLocationOpen}
        onClose={() => setIsLocationOpen(false)}
        currentLanguage={currentLanguage}
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
      />

      <AnimatePresence>
        {isEarningsOpen && (
          <EarningsModal
            isOpen={isEarningsOpen}
            onClose={() => setIsEarningsOpen(false)}
            transactions={transactions}
            activeRentals={activeRentals}
            payoutSettings={payoutSettings}
            onUpdatePayoutSettings={setPayoutSettings}
            onAddTransaction={handleAddTransaction}
            onUpdateTransactionStatus={handleUpdateTransactionStatus}
            onCompleteActiveRental={handleCompleteActiveRental}
            onResetAllEarnings={handleResetAllEarnings}
            onRestoreDemoData={handleRestoreDemoData}
            onNotify={notify}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAccountOpen && (
          <AccountSettingsModal
            isOpen={isAccountOpen}
            onClose={() => setIsAccountOpen(false)}
            user={user}
            currentLanguage={currentLanguage}
            payoutSettings={payoutSettings}
            onSaveProfile={handleSaveProfile}
            onLanguageChange={setCurrentLanguage}
            onOpenPayouts={() => setIsEarningsOpen(true)}
            onNotify={notify}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {infoModalType && (
          <InfoModal
            type={infoModalType}
            onClose={() => setInfoModalType(null)}
            onStartListing={() => setIsUploadOpen(true)}
          />
        )}
      </AnimatePresence>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Mobile Primary Action */}
      <button
        onClick={() => setIsUploadOpen(true)}
        aria-label="List an item for rent"
        className="md:hidden fixed bottom-5 right-5 bg-oprent-yellow text-oprent-purple w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center z-40 active:scale-95 transition-transform border border-yellow-500/40"
      >
        <Plus size={26} strokeWidth={3} />
      </button>
    </div>
  );
};

export default App;
