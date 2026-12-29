import React, { useState, useMemo, useEffect } from 'react';
import {
  X, Wallet, TrendingUp, ArrowUpRight, ArrowDownRight,
  Clock, ShieldCheck, Download, RotateCcw, Search,
  Check, Landmark, Smartphone, AlertTriangle, Plus, CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import { Transaction, ActiveRental, PayoutSettings } from '../lib/types';

interface EarningsModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  activeRentals: ActiveRental[];
  payoutSettings: PayoutSettings;
  onUpdatePayoutSettings: (settings: PayoutSettings) => void;
  onAddTransaction: (tx: Transaction) => void;
  onUpdateTransactionStatus: (id: string, status: Transaction['status']) => void;
  onCompleteActiveRental: (rentalId: string) => void;
  onResetAllEarnings: () => void;
  onRestoreDemoData: () => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const getWeekNumber = (d: Date) => {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};

const formatINR = (num: number) =>
  num.toLocaleString('en-IN', { maximumFractionDigits: 0 });

const EarningsModal: React.FC<EarningsModalProps> = ({
  isOpen,
  onClose,
  transactions,
  activeRentals,
  payoutSettings,
  onUpdatePayoutSettings,
  onAddTransaction,
  onUpdateTransactionStatus,
  onCompleteActiveRental,
  onResetAllEarnings,
  onRestoreDemoData,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'active'>('overview');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showPayoutSettings, setShowPayoutSettings] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Filters for transactions tab
  const [txSearch, setTxSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Transaction['status']>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | Transaction['type']>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Withdraw form state
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState<'bank' | 'upi'>('bank');
  const [payoutSpeed, setPayoutSpeed] = useState<'instant' | 'scheduled'>('instant');
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  // Payout settings draft
  const [draftPayout, setDraftPayout] = useState<PayoutSettings>(payoutSettings);

  useEffect(() => {
    setDraftPayout(payoutSettings);
  }, [payoutSettings, showPayoutSettings]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showResetConfirm) setShowResetConfirm(false);
        else if (showWithdrawModal) setShowWithdrawModal(false);
        else if (showPayoutSettings) setShowPayoutSettings(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose, showResetConfirm, showWithdrawModal, showPayoutSettings]);

  // Dynamic stats strictly derived from transactions
  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const currentWeek = getWeekNumber(now);
    const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const prevMonth = prevMonthDate.getMonth();
    const prevMonthYear = prevMonthDate.getFullYear();

    return transactions.reduce(
      (acc, tx) => {
        const txDate = new Date(`${tx.date}T00:00:00`);
        const txMonth = txDate.getMonth();
        const txYear = txDate.getFullYear();
        const txWeek = getWeekNumber(txDate);

        if (tx.type === 'payout') {
          if (tx.status !== 'cancelled') {
            acc.totalWithdrawn += Math.abs(tx.netAmount);
          }
          return acc;
        }

        if (tx.status === 'completed') {
          acc.totalEarned += tx.netAmount;
          acc.totalFees += tx.commission;

          if (txMonth === currentMonth && txYear === currentYear) {
            acc.thisMonthEarnings += tx.netAmount;
          }
          if (txMonth === prevMonth && txYear === prevMonthYear) {
            acc.lastMonthEarnings += tx.netAmount;
          }
          if (txWeek === currentWeek && txYear === currentYear) {
            acc.weeklyEarnings += tx.netAmount;
          }
        }
        if (tx.status === 'pending') {
          acc.pendingEarnings += tx.netAmount;
        }
        return acc;
      },
      {
        totalEarned: 0,
        thisMonthEarnings: 0,
        lastMonthEarnings: 0,
        weeklyEarnings: 0,
        totalWithdrawn: 0,
        totalFees: 0,
        pendingEarnings: 0,
      }
    );
  }, [transactions]);

  const availableBalance = Math.max(0, stats.totalEarned - stats.totalWithdrawn);

  const monthDeltaPct = useMemo(() => {
    if (stats.lastMonthEarnings === 0) return stats.thisMonthEarnings > 0 ? 100 : 0;
    return Math.round(((stats.thisMonthEarnings - stats.lastMonthEarnings) / stats.lastMonthEarnings) * 100);
  }, [stats.thisMonthEarnings, stats.lastMonthEarnings]);

  // Last 7 days chart derived from transactions
  const chartData = useMemo(() => {
    const days: { dateKey: string; name: string; amount: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().split('T')[0];
      const name = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ dateKey, name, amount: 0 });
    }
    const map = new Map(days.map(d => [d.dateKey, d]));
    transactions.forEach(tx => {
      if (tx.status === 'completed' && tx.type !== 'payout') {
        const slot = map.get(tx.date);
        if (slot) slot.amount += tx.netAmount;
      }
    });
    return days.map(({ name, amount }) => ({ name, amount }));
  }, [transactions]);

  // Category breakdown and top product derived from transactions
  const { categoryBreakdown, topProduct } = useMemo(() => {
    const catTotals: Record<string, number> = {};
    const prodTotals: Record<string, number> = {};

    transactions.forEach(tx => {
      if (tx.status !== 'completed' || tx.type !== 'rental') return;
      const cat = tx.category || 'Other';
      catTotals[cat] = (catTotals[cat] || 0) + tx.netAmount;
      if (tx.item) {
        prodTotals[tx.item] = (prodTotals[tx.item] || 0) + tx.netAmount;
      }
    });

    const entries = Object.entries(catTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    const maxVal = entries[0]?.[1] || 1;
    const breakdown = entries.map(([name, value]) => ({
      name,
      value,
      pct: Math.max(6, Math.round((value / maxVal) * 100)),
    }));

    const topProdEntry = Object.entries(prodTotals).sort((a, b) => b[1] - a[1])[0];
    return {
      categoryBreakdown: breakdown,
      topProduct: topProdEntry ? { name: topProdEntry[0], earned: topProdEntry[1] } : null,
    };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(tx => {
        if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (txSearch.trim()) {
          const q = txSearch.toLowerCase();
          const label = (tx.item || tx.type).toLowerCase();
          const cat = (tx.category || '').toLowerCase();
          if (!label.includes(q) && !cat.includes(q) && !tx.date.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, statusFilter, typeFilter, txSearch]);

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(withdrawAmount);
    if (!amt || isNaN(amt)) {
      setWithdrawError('Enter a valid withdrawal amount.');
      return;
    }
    if (amt < 100) {
      setWithdrawError('Minimum withdrawal limit is ₹100.');
      return;
    }
    if (amt > availableBalance) {
      setWithdrawError(`Exceeds available balance (₹${formatINR(availableBalance)}).`);
      return;
    }

    const methodLabel =
      withdrawMethod === 'bank'
        ? `${payoutSettings.bankName} **** ${payoutSettings.accountLast4}`
        : `UPI: ${payoutSettings.upiId}`;

    onAddTransaction({
      id: `tx-po-${Date.now()}`,
      type: 'payout',
      amount: -amt,
      commission: 0,
      netAmount: -amt,
      status: payoutSpeed === 'instant' ? 'completed' : 'pending',
      date: new Date().toISOString().split('T')[0],
      item: payoutSpeed === 'instant' ? 'Instant Withdrawal' : 'Scheduled Payout',
      payoutMethod: methodLabel,
    });

    setWithdrawAmount('');
    setWithdrawError(null);
    setShowWithdrawModal(false);
    onNotify(`Withdrawal of ₹${formatINR(amt)} requested to ${methodLabel}.`, 'success');
  };

  const handleSavePayoutSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftPayout.bankName.trim() || !draftPayout.accountLast4.trim()) {
      onNotify('Please complete your bank details.', 'error');
      return;
    }
    onUpdatePayoutSettings({
      ...draftPayout,
      accountLast4: draftPayout.accountLast4.slice(-4),
    });
    setShowPayoutSettings(false);
    onNotify('Payout settings saved.', 'success');
  };

  const handleDownloadCSV = () => {
    if (filteredTransactions.length === 0) {
      onNotify('No transactions to export.', 'info');
      return;
    }
    const headers = ['Date', 'Type', 'Item', 'Category', 'Gross (INR)', 'Commission (INR)', 'Net (INR)', 'Status'];
    const rows = filteredTransactions.map(tx => [
      tx.date,
      tx.type,
      `"${(tx.item || 'Withdrawal').replace(/"/g, '""')}"`,
      `"${(tx.category || '').replace(/"/g, '""')}"`,
      Math.abs(tx.amount),
      tx.commission,
      tx.netAmount,
      tx.status,
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oprent-earnings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Statement exported as CSV.', 'success');
  };

  const handleConfirmReset = () => {
    onResetAllEarnings();
    setShowResetConfirm(false);
    onNotify('All-time revenue and transaction history reset to ₹0.00.', 'info');
  };

  const handleQuickAddDemoEarning = () => {
    const sampleItems = [
      { item: 'Professional DSLR Camera', category: 'Electronics', amount: 1500 },
      { item: 'Mountain E-Bike', category: 'Vehicles', amount: 800 },
      { item: 'Vintage Electric Guitar', category: 'Musical Instruments', amount: 900 },
    ];
    const pick = sampleItems[Math.floor(Math.random() * sampleItems.length)];
    const commission = Math.round(pick.amount * 0.2);
    onAddTransaction({
      id: `tx-rent-${Date.now()}`,
      type: 'rental',
      amount: pick.amount,
      commission,
      netAmount: pick.amount - commission,
      status: 'completed',
      date: new Date().toISOString().split('T')[0],
      item: pick.item,
      category: pick.category,
    });
    onNotify(`Credited ₹${formatINR(pick.amount - commission)} net from ${pick.item}.`, 'success');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-6">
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
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-5xl bg-white rounded-3xl sm:rounded-[36px] shadow-2xl overflow-hidden flex flex-col h-[92vh] sm:h-[88vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 sm:px-8 sm:py-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-oprent-purple rounded-2xl flex items-center justify-center text-oprent-yellow shadow-md">
                <Wallet size={22} strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight leading-tight">
                  Financial Hub
                </h2>
                <p className="text-gray-500 text-xs font-medium">
                  Earnings, transactions, and payouts
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close Financial Hub"
              className="sm:hidden p-2 hover:bg-gray-100 rounded-xl text-gray-500 hover:text-gray-900 transition-colors"
            >
              <X size={22} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-1 sm:flex-initial bg-gray-100 p-1 rounded-xl">
              {([
                { id: 'overview', label: 'Overview' },
                { id: 'transactions', label: 'Transactions' },
                { id: 'active', label: `Active (${activeRentals.length})` },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? 'bg-white text-oprent-purple shadow-sm'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              aria-label="Close Financial Hub"
              className="hidden sm:flex p-2.5 hover:bg-gray-100 rounded-xl transition-colors text-gray-400 hover:text-gray-900"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-7 bg-gray-50/40">
          {activeTab === 'overview' && (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Available Balance Card */}
                <div className="bg-oprent-purple p-6 rounded-3xl text-white shadow-lg flex flex-col justify-between">
                  <div>
                    <p className="text-white/70 text-xs font-semibold mb-2">Available for payout</p>
                    <div className="flex items-baseline gap-0.5 mb-5 tabular-nums">
                      <span className="text-3xl font-extrabold">₹{formatINR(availableBalance)}</span>
                      <span className="text-white/50 text-sm font-semibold">.00</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setWithdrawError(null);
                      setShowWithdrawModal(true);
                    }}
                    className="w-full py-2.5 px-4 bg-oprent-yellow text-oprent-purple rounded-xl font-bold text-xs hover:brightness-95 active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    Withdraw now
                  </button>
                </div>

                {/* Total Earned Card with always-visible Reset Button */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <p className="text-gray-500 text-xs font-semibold">Total earned</p>
                    <button
                      onClick={() => setShowResetConfirm(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors border border-red-200 whitespace-nowrap shrink-0 active:scale-95"
                    >
                      <RotateCcw size={12} strokeWidth={2.5} />
                      Reset
                    </button>
                  </div>
                  <div>
                    <div className="flex items-baseline gap-0.5 tabular-nums">
                      <span className="text-2xl font-extrabold text-gray-900">₹{formatINR(stats.totalEarned)}</span>
                      <span className="text-gray-400 text-xs font-semibold">.00</span>
                    </div>
                    <p className="text-gray-400 text-xs font-medium mt-2">
                      All-time net · ₹{formatINR(stats.totalFees)} fees
                    </p>
                  </div>
                </div>

                {/* This Month */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-gray-500 text-xs font-semibold">This month</p>
                    <TrendingUp size={16} className="text-green-600" />
                  </div>
                  <div>
                    <div className="flex items-baseline gap-0.5 tabular-nums">
                      <span className="text-2xl font-extrabold text-gray-900">₹{formatINR(stats.thisMonthEarnings)}</span>
                      <span className="text-gray-400 text-xs font-semibold">.00</span>
                    </div>
                    <p className={`text-xs font-semibold mt-2 tabular-nums ${monthDeltaPct >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                      {monthDeltaPct >= 0 ? `+${monthDeltaPct}%` : `${monthDeltaPct}%`} vs last month · resets monthly
                    </p>
                  </div>
                </div>

                {/* Weekly Earnings */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-gray-500 text-xs font-semibold">Weekly earnings</p>
                    <Clock size={16} className="text-oprent-purple" />
                  </div>
                  <div>
                    <div className="flex items-baseline gap-0.5 tabular-nums">
                      <span className="text-2xl font-extrabold text-gray-900">₹{formatINR(stats.weeklyEarnings)}</span>
                      <span className="text-gray-400 text-xs font-semibold">.00</span>
                    </div>
                    <p className="text-gray-400 text-xs font-medium mt-2">
                      Current week · resets weekly
                    </p>
                  </div>
                </div>
              </div>

              {/* Chart & Category Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <div>
                      <h3 className="text-base font-extrabold text-gray-900">Earnings growth</h3>
                      <p className="text-gray-500 text-xs">Net rental revenue over the last 7 days</p>
                    </div>
                    <button
                      onClick={handleQuickAddDemoEarning}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-oprent-purple/5 text-oprent-purple hover:bg-oprent-purple/10 rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <Plus size={14} /> Record rental
                    </button>
                  </div>
                  <div className="h-[240px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="oprentEarningsFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2D033B" stopOpacity={0.18} />
                            <stop offset="95%" stopColor="#2D033B" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
                          dy={8}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
                          tickFormatter={(v) => `₹${v}`}
                        />
                        <Tooltip
                          formatter={(value: number) => [`₹${formatINR(value)}`, 'Net Earned']}
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                            fontSize: '12px',
                            fontWeight: 700,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="amount"
                          stroke="#2D033B"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#oprentEarningsFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col">
                  <h3 className="text-base font-extrabold text-gray-900 mb-1">Category breakdown</h3>
                  <p className="text-gray-500 text-xs mb-6">Completed net earnings by category</p>

                  {categoryBreakdown.length > 0 ? (
                    <div className="space-y-4 flex-1">
                      {categoryBreakdown.map((cat) => (
                        <div key={cat.name}>
                          <div className="flex justify-between text-xs font-bold mb-1.5 tabular-nums">
                            <span className="text-gray-600 truncate pr-2">{cat.name}</span>
                            <span className="text-oprent-purple shrink-0">₹{formatINR(cat.value)}</span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-oprent-purple rounded-full transition-all duration-300"
                              style={{ width: `${cat.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
                      <p className="text-gray-400 text-xs font-medium mb-3">
                        No completed rental earnings yet.
                      </p>
                      <button
                        onClick={onRestoreDemoData}
                        className="text-xs font-bold text-oprent-purple hover:underline"
                      >
                        Load sample data
                      </button>
                    </div>
                  )}

                  <div className="mt-6 pt-5 border-t border-gray-100">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-gray-500 font-semibold">Top product</span>
                      <span className="font-extrabold text-oprent-purple truncate">
                        {topProduct ? topProduct.name : '—'}
                      </span>
                    </div>
                    {stats.pendingEarnings > 0 && (
                      <div className="flex items-center justify-between gap-2 text-xs mt-2 tabular-nums">
                        <span className="text-gray-500 font-semibold">Pending clearance</span>
                        <span className="font-bold text-amber-700">₹{formatINR(stats.pendingEarnings)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900">Transaction history</h3>
                  <p className="text-xs text-gray-500 tabular-nums">
                    {filteredTransactions.length} {filteredTransactions.length === 1 ? 'entry' : 'entries'} shown
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-56">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input
                      type="text"
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      placeholder="Search item or date..."
                      className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-9 pr-3 text-xs font-medium focus:outline-none focus:border-oprent-purple"
                    />
                  </div>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                      showFilters || statusFilter !== 'all' || typeFilter !== 'all'
                        ? 'bg-oprent-purple text-oprent-yellow border-oprent-purple'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    Filter
                  </button>
                  <button
                    onClick={handleDownloadCSV}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-bold hover:border-oprent-purple hover:text-oprent-purple transition-colors whitespace-nowrap"
                  >
                    <Download size={14} /> Export CSV
                  </button>
                </div>
              </div>

              {showFilters && (
                <div className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500">Status</span>
                    <div className="flex bg-gray-100 p-0.5 rounded-lg">
                      {(['all', 'completed', 'pending', 'cancelled'] as const).map(s => (
                        <button
                          key={s}
                          onClick={() => setStatusFilter(s)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors ${
                            statusFilter === s ? 'bg-white text-oprent-purple shadow-sm' : 'text-gray-500 hover:text-gray-900'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500">Type</span>
                    <div className="flex bg-gray-100 p-0.5 rounded-lg">
                      {(['all', 'rental', 'payout', 'reward'] as const).map(t => (
                        <button
                          key={t}
                          onClick={() => setTypeFilter(t)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors ${
                            typeFilter === t ? 'bg-white text-oprent-purple shadow-sm' : 'text-gray-500 hover:text-gray-900'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  {(statusFilter !== 'all' || typeFilter !== 'all' || txSearch) && (
                    <button
                      onClick={() => { setStatusFilter('all'); setTypeFilter('all'); setTxSearch(''); }}
                      className="text-xs font-bold text-red-600 hover:underline ml-auto"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}

              <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-500">Date & Item</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 text-right">Gross</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 text-right">Fee (20%)</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 text-right">Net</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 text-center">Status</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-500 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredTransactions.length > 0 ? (
                        filteredTransactions.map((tx) => (
                          <tr key={tx.id} className="hover:bg-gray-50/70 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                  tx.type === 'rental' ? 'bg-blue-50 text-blue-600' :
                                  tx.type === 'payout' ? 'bg-oprent-purple/10 text-oprent-purple' : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {tx.type === 'payout' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-gray-900 truncate">{tx.item || 'Withdrawal'}</p>
                                  <p className="text-xs text-gray-500">
                                    {tx.date} · <span className="capitalize">{tx.type}</span>
                                    {tx.payoutMethod ? ` · ${tx.payoutMethod}` : tx.category ? ` · ${tx.category}` : ''}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-gray-600 text-right tabular-nums">
                              ₹{formatINR(Math.abs(tx.amount))}
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-red-600 text-right tabular-nums">
                              {tx.commission > 0 ? `-₹${formatINR(tx.commission)}` : '—'}
                            </td>
                            <td className={`px-6 py-4 text-sm font-bold text-right tabular-nums ${
                              tx.netAmount > 0 ? 'text-green-700' : 'text-gray-900'
                            }`}>
                              {tx.netAmount > 0 ? '+' : '-'}₹{formatINR(Math.abs(tx.netAmount))}
                            </td>
                            <td className="px-6 py-4 text-center text-xs font-bold capitalize">
                              <span className={
                                tx.status === 'completed' ? 'text-green-700' :
                                tx.status === 'pending' ? 'text-amber-700' : 'text-red-600'
                              }>
                                {tx.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              {tx.status === 'pending' ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    onClick={() => {
                                      onUpdateTransactionStatus(tx.id, 'completed');
                                      onNotify('Transaction marked completed.', 'success');
                                    }}
                                    className="text-xs font-bold text-green-700 hover:underline whitespace-nowrap"
                                  >
                                    Complete
                                  </button>
                                  <button
                                    onClick={() => {
                                      onUpdateTransactionStatus(tx.id, 'cancelled');
                                      onNotify('Transaction cancelled.', 'info');
                                    }}
                                    className="text-xs font-bold text-red-600 hover:underline whitespace-nowrap"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-gray-300">—</span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-6 py-14 text-center">
                            <p className="text-gray-500 text-sm font-semibold mb-2">No transactions found</p>
                            <p className="text-gray-400 text-xs mb-4">
                              {transactions.length === 0
                                ? 'Your earnings tracker is starting fresh from ₹0.00.'
                                : 'Try clearing your search or status filter.'}
                            </p>
                            {transactions.length === 0 && (
                              <button
                                onClick={onRestoreDemoData}
                                className="px-4 py-2 bg-oprent-purple/5 text-oprent-purple rounded-xl text-xs font-bold hover:bg-oprent-purple/10 transition-colors"
                              >
                                Restore sample transactions
                              </button>
                            )}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'active' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-lg font-extrabold text-gray-900">Ongoing rentals</h3>
                <p className="text-xs text-gray-500">
                  Complete an ongoing rental to credit net earnings (after 20% fee) to your balance.
                </p>
              </div>
              {activeRentals.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {activeRentals.map((rental) => (
                    <div
                      key={rental.id}
                      className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-5"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <h4 className="text-lg font-extrabold text-gray-900">{rental.item}</h4>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {rental.category} · #{rental.id} · Payout est. {rental.payoutDate}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-oprent-purple shrink-0">Ongoing</span>
                      </div>

                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="bg-gray-50 p-3 rounded-2xl">
                          <p className="text-xs text-gray-500 mb-0.5">Daily rate</p>
                          <p className="text-sm font-extrabold text-gray-900 tabular-nums">₹{formatINR(rental.dailyRate)}</p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-2xl">
                          <p className="text-xs text-gray-500 mb-0.5">Duration</p>
                          <p className="text-sm font-extrabold text-gray-900 tabular-nums">{rental.days} days</p>
                        </div>
                        <div className="bg-green-50 p-3 rounded-2xl">
                          <p className="text-xs text-green-700 mb-0.5">Net payout</p>
                          <p className="text-sm font-extrabold text-green-700 tabular-nums">₹{formatINR(rental.expectedEarnings)}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          onCompleteActiveRental(rental.id);
                          onNotify(`₹${formatINR(rental.expectedEarnings)} credited from ${rental.item}.`, 'success');
                        }}
                        className="w-full py-2.5 px-4 bg-oprent-purple text-oprent-yellow rounded-xl font-bold text-xs hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 size={15} /> Complete & credit earnings
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center">
                  <p className="text-gray-700 font-bold text-sm mb-1">All active rentals are completed</p>
                  <p className="text-gray-400 text-xs">New rental requests will appear here automatically.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 sm:px-8 bg-white border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-gray-600 font-medium">
            <ShieldCheck size={16} className="text-oprent-purple shrink-0" />
            <span>
              Linked account: <strong className="text-gray-900">{payoutSettings.bankName} **** {payoutSettings.accountLast4}</strong>
              {payoutSettings.upiId ? ` · ${payoutSettings.upiId}` : ''}
            </span>
          </div>
          <button
            onClick={() => setShowPayoutSettings(true)}
            className="w-full sm:w-auto px-5 py-2.5 bg-oprent-purple text-white rounded-xl font-bold text-xs hover:brightness-110 transition-all active:scale-95 whitespace-nowrap"
          >
            Manage payouts
          </button>
        </div>

        {/* Withdraw Sub-Modal */}
        <AnimatePresence>
          {showWithdrawModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setShowWithdrawModal(false)}
            >
              <motion.form
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleWithdrawSubmit}
                className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-gray-900">Withdraw funds</h3>
                  <button
                    type="button"
                    onClick={() => setShowWithdrawModal(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-900 rounded-lg"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500">Available balance</span>
                  <span className="text-lg font-extrabold text-oprent-purple tabular-nums">
                    ₹{formatINR(availableBalance)}.00
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700">Amount (INR)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-500">₹</span>
                    <input
                      type="number"
                      min={100}
                      max={availableBalance}
                      value={withdrawAmount}
                      onChange={(e) => {
                        setWithdrawAmount(e.target.value);
                        setWithdrawError(null);
                      }}
                      placeholder="Enter amount (min ₹100)"
                      className="w-full border border-gray-200 rounded-xl py-3 pl-9 pr-16 text-sm font-bold focus:outline-none focus:border-oprent-purple tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setWithdrawAmount(availableBalance.toString());
                        setWithdrawError(null);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-oprent-purple hover:underline"
                    >
                      Max
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700">Destination</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setWithdrawMethod('bank')}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        withdrawMethod === 'bank'
                          ? 'border-oprent-purple bg-oprent-purple/5 text-oprent-purple'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      <Landmark size={16} className="mb-1" />
                      <p className="text-xs font-bold truncate">{payoutSettings.bankName}</p>
                      <p className="text-[11px] opacity-75">**** {payoutSettings.accountLast4}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWithdrawMethod('upi')}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        withdrawMethod === 'upi'
                          ? 'border-oprent-purple bg-oprent-purple/5 text-oprent-purple'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      <Smartphone size={16} className="mb-1" />
                      <p className="text-xs font-bold">UPI Transfer</p>
                      <p className="text-[11px] opacity-75 truncate">{payoutSettings.upiId || 'Not set'}</p>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700">Payout schedule</label>
                  <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setPayoutSpeed('instant')}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                        payoutSpeed === 'instant' ? 'bg-white text-oprent-purple shadow-sm' : 'text-gray-500'
                      }`}
                    >
                      Instant payout
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayoutSpeed('scheduled')}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                        payoutSpeed === 'scheduled' ? 'bg-white text-oprent-purple shadow-sm' : 'text-gray-500'
                      }`}
                    >
                      Scheduled (2–3 days)
                    </button>
                  </div>
                </div>

                {withdrawError && (
                  <p className="text-xs font-semibold text-red-600">{withdrawError}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-oprent-purple text-oprent-yellow rounded-xl font-bold text-sm hover:brightness-110 transition-all"
                >
                  Confirm withdrawal
                </button>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Manage Payouts Sub-Modal */}
        <AnimatePresence>
          {showPayoutSettings && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setShowPayoutSettings(false)}
            >
              <motion.form
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSavePayoutSettings}
                className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-gray-900">Manage payout methods</h3>
                  <button
                    type="button"
                    onClick={() => setShowPayoutSettings(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-900 rounded-lg"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">Bank name</label>
                  <input
                    type="text"
                    value={draftPayout.bankName}
                    onChange={(e) => setDraftPayout({ ...draftPayout, bankName: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-oprent-purple"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">Last 4 digits</label>
                    <input
                      type="text"
                      maxLength={4}
                      value={draftPayout.accountLast4}
                      onChange={(e) => setDraftPayout({ ...draftPayout, accountLast4: e.target.value.replace(/\D/g, '') })}
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-oprent-purple tabular-nums"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">IFSC code</label>
                    <input
                      type="text"
                      value={draftPayout.ifsc}
                      onChange={(e) => setDraftPayout({ ...draftPayout, ifsc: e.target.value.toUpperCase() })}
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-oprent-purple"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">Account holder name</label>
                  <input
                    type="text"
                    value={draftPayout.accountHolder}
                    onChange={(e) => setDraftPayout({ ...draftPayout, accountHolder: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-oprent-purple"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">UPI ID</label>
                  <input
                    type="text"
                    value={draftPayout.upiId}
                    onChange={(e) => setDraftPayout({ ...draftPayout, upiId: e.target.value })}
                    placeholder="name@upi"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-oprent-purple"
                  />
                </div>

                <label className="flex items-center justify-between pt-2 cursor-pointer">
                  <span className="text-xs font-semibold text-gray-700">Enable weekly auto-payout</span>
                  <button
                    type="button"
                    onClick={() => setDraftPayout({ ...draftPayout, autoPayout: !draftPayout.autoPayout })}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                      draftPayout.autoPayout ? 'bg-oprent-purple' : 'bg-gray-200'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        draftPayout.autoPayout ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>

                <button
                  type="submit"
                  className="w-full py-3 bg-oprent-purple text-oprent-yellow rounded-xl font-bold text-sm hover:brightness-110 transition-all flex items-center justify-center gap-2 mt-2"
                >
                  <Check size={16} /> Save payout details
                </button>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reset Confirmation Dialog (No browser confirm popup!) */}
        <AnimatePresence>
          {showResetConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setShowResetConfirm(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-sm shadow-2xl text-center space-y-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                  <AlertTriangle size={24} />
                </div>
                <h3 className="text-lg font-extrabold text-gray-900">Reset all-time revenue?</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  This will set Total Earned, This Month, and Weekly Earnings to <strong>₹0.00</strong> and clear your transaction history so new transactions track fresh from zero.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="py-2.5 px-4 bg-gray-100 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmReset}
                    className="py-2.5 px-4 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors"
                  >
                    Reset to ₹0
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default EarningsModal;
