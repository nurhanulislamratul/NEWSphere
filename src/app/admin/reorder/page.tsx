'use client';

import { useState, useEffect } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Star,
  X,
  Plus,
  Save,
  RotateCcw,
  GripVertical,
  Search,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import SafeImage from '@/components/safe-image';

interface NewsItem {
  id: string;
  title: string;
  slug: string;
  featuredImage?: string | null;
  category?: { id?: string; name: string; slug: string };
  publishedAt?: string | null;
  isPinned?: boolean;
}

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
}

const HOMEPAGE_CATEGORY_SLUGS = [
  'bangladesh',
  'khulnanchal',
  'politics',
  'international',
  'economy',
  'education',
  'sports',
  'entertainment',
  'motamot',
  'literature',
];

const toBn = (num: number | string) => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bn[parseInt(d, 10)]);
};

export default function AdminReorderPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('top_news');
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [poolNews, setPoolNews] = useState<NewsItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [poolSearch, setPoolSearch] = useState<string>('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchReorderData = async (catSlug: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/reorder?category=${encodeURIComponent(catSlug)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok) {
        setCategories(data.categories || []);
        setNewsList(data.news || []);
        setPoolNews(data.poolNews || []);
        setSavedIds(data.savedIds || []);
        setHasUnsavedChanges(false);
      } else {
        setMessage({ type: 'error', text: data.error || 'সংবাদ লোড করতে সমস্যা হয়েছে।' });
      }
    } catch {
      setMessage({ type: 'error', text: 'সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReorderData(selectedCategory);
  }, [selectedCategory]);

  // Move up/down
  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= newsList.length) return;
    const updated = [...newsList];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, { ...moved, isPinned: true });
    setNewsList(updated);
    setHasUnsavedChanges(true);
  };

  // Move directly to #1 (Main Lead)
  const makeLead = (index: number) => {
    if (index === 0) return;
    const updated = [...newsList];
    const [moved] = updated.splice(index, 1);
    updated.unshift({ ...moved, isPinned: true });
    setNewsList(updated);
    setHasUnsavedChanges(true);
  };

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    const updated = [...newsList];
    const [moved] = updated.splice(draggedIndex, 1);
    updated.splice(index, 0, { ...moved, isPinned: true });
    setDraggedIndex(index);
    setNewsList(updated);
    setHasUnsavedChanges(true);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Top / Untop instant actions (for Top News mode)
  const handleQuickTopAction = async (newsId: string, action: 'top' | 'untop' | 'make_lead') => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: 'top_news',
          action,
          newsId,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: data.message });
        await fetchReorderData('top_news');
      } else {
        setMessage({ type: 'error', text: data.error || 'অ্যাকশন ব্যর্থ হয়েছে।' });
      }
    } catch {
      setMessage({ type: 'error', text: 'সার্ভারে সমস্যা হয়েছে।' });
    } finally {
      setSaving(false);
    }
  };

  // Save full manual order
  const handleSaveOrder = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const newsIds = newsList.map((n) => n.id);
      const res = await fetch('/api/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          newsIds,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: data.message || 'নতুন ক্রম সফলভাবে সেভ হয়েছে!' });
        setHasUnsavedChanges(false);
        await fetchReorderData(selectedCategory);
      } else {
        setMessage({ type: 'error', text: data.error || 'সেভ করতে সমস্যা হয়েছে।' });
      }
    } catch {
      setMessage({ type: 'error', text: 'সার্ভারে সংযোগ করতে সমস্যা হয়েছে।' });
    } finally {
      setSaving(false);
    }
  };

  // Reset to chronological order
  const handleResetOrder = async () => {
    if (!confirm('এই সেকশনের ম্যানুয়াল ক্রম রিসেট করে সর্বশেষ সময় অনুযায়ী সাজাতে চান?')) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          action: 'reset',
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: data.message });
        await fetchReorderData(selectedCategory);
      } else {
        setMessage({ type: 'error', text: data.error || 'রিসেট ব্যর্থ হয়েছে।' });
      }
    } catch {
      setMessage({ type: 'error', text: 'সার্ভারে সমস্যা হয়েছে।' });
    } finally {
      setSaving(false);
    }
  };

  const mainCategories = HOMEPAGE_CATEGORY_SLUGS
    .map((slug) => categories.find((c) => c.slug === slug))
    .filter(Boolean) as CategoryOption[];

  const otherCategories = categories.filter(
    (c) => !c.parentId && !HOMEPAGE_CATEGORY_SLUGS.includes(c.slug)
  );

  const isTopMode = selectedCategory === 'top_news';
  const pinnedIdSet = new Set(savedIds);

  const filteredPool = poolNews.filter((item) => {
    if (!poolSearch.trim()) return true;
    const q = poolSearch.toLowerCase().trim();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.category?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#1e293b] font-sans -m-4 sm:-m-6 lg:-m-8 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header Bar */}
        <div className="bg-white border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#031662] m-0">
              নিউজ রিঅর্ডার ও Top / Untop ম্যানেজার
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 m-0">
              ড্র্যাগ করে অথবা ↑ / ↓ / লিড বাটন দিয়ে হোমপেজ ও ক্যাটাগরির নিউজ সাজান এবং সেভ করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#0693FF] min-w-[240px]"
            >
              <option value="top_news">★ টপ নিউজ (হোমপেজ লিড + ৯টি)</option>
              <optgroup label="হোমপেজ ক্যাটাগরি">
                {mainCategories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </optgroup>
              {otherCategories.length > 0 && (
                <optgroup label="অন্যান্য ক্যাটাগরি">
                  {otherCategories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            <button
              type="button"
              onClick={handleResetOrder}
              disabled={saving || loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold transition disabled:opacity-50"
            >
              <RotateCcw size={15} />
              <span>রিসেট</span>
            </button>

            <button
              type="button"
              onClick={handleSaveOrder}
              disabled={saving || loading || newsList.length === 0}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-white text-xs sm:text-sm font-bold transition disabled:opacity-50 ${
                hasUnsavedChanges
                  ? 'bg-[#e60023] hover:bg-red-700 animate-pulse'
                  : 'bg-[#031662] hover:bg-[#0565d6]'
              }`}
            >
              <Save size={15} />
              <span>{saving ? 'সেভ হচ্ছে...' : hasUnsavedChanges ? 'পরিবর্তন সেভ করুন' : 'সেভ করুন'}</span>
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {message && (
          <div
            className={`px-4 py-3 border text-sm font-semibold flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {message.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Active Ordered List */}
        <div className="bg-white border border-slate-200 shadow-2xs">
          <div className="bg-gradient-to-r from-[#031662] via-[#043096] to-[#0565d6] text-white px-4 py-2.5 flex items-center justify-between">
            <span className="font-bold text-sm sm:text-base">
              {isTopMode
                ? `সিলেক্ট করা টপ নিউজ (${toBn(newsList.length)}/১০টি) — শুধু এগুলোই হোমপেজের টপে দেখাবে`
                : `ক্যাটাগরি ক্রম (মোট ${toBn(newsList.length)}টি — প্রথম ৫টি হোমপেজে দেখায়)`}
            </span>
            {hasUnsavedChanges && (
              <span className="text-xs bg-amber-400 text-slate-950 font-bold px-2 py-0.5">
                সেভ করা হয়নি
              </span>
            )}
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
          ) : newsList.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              {isTopMode
                ? 'এখন কোনো Top News সিলেক্ট করা নেই। নিচের "সব প্রকাশিত সংবাদ" তালিকা থেকে "Top করুন" বা "লিড (#১)" বাটনে ক্লিক করে নিউজ সিলেক্ট করুন।'
                : 'এই ক্যাটাগরিতে কোনো প্রকাশিত সংবাদ পাওয়া যায়নি।'}
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {newsList.map((item, index) => {
                const isLead = index === 0;
                const isPinned = isTopMode ? pinnedIdSet.has(item.id) || item.isPinned : item.isPinned;
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`p-3 flex flex-col sm:flex-row sm:items-center gap-3 transition cursor-grab active:cursor-grabbing ${
                      draggedIndex === index
                        ? 'bg-blue-50 ring-2 ring-[#0693FF]'
                        : isLead
                          ? 'bg-red-50/40'
                          : 'hover:bg-slate-50'
                    }`}
                  >
                    {/* Left: Drag Handle + Rank + Thumbnail + Title */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <GripVertical size={18} className="text-slate-400 shrink-0 hidden sm:block" />

                      <div
                        className={`w-10 h-10 shrink-0 flex flex-col items-center justify-center font-bold text-xs ${
                          isLead
                            ? 'bg-[#e60023] text-white'
                            : index < 5 || isTopMode
                              ? 'bg-[#031662] text-white'
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        <span>#{toBn(index + 1)}</span>
                        {isLead && <span className="text-[9px] leading-none">লিড</span>}
                      </div>

                      <div className="w-20 h-12 shrink-0 bg-slate-100 overflow-hidden border border-slate-200">
                        <SafeImage
                          src={item.featuredImage}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                          {item.category?.name && (
                            <span className="text-[11px] bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 font-semibold">
                              {item.category.name}
                            </span>
                          )}
                          {isTopMode && (
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 ${
                                isPinned
                                  ? 'bg-blue-100 text-[#031662] border border-blue-200'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {isPinned ? 'TOP (পিন করা)' : 'AUTO (সর্বশেষ)'}
                            </span>
                          )}
                        </div>
                        <p className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-snug m-0 break-words">
                          {item.title}
                        </p>
                      </div>
                    </div>

                    {/* Right: Controls (Up / Down / Make Lead / Untop) */}
                    <div className="flex items-center justify-end gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveItem(index, -1)}
                        disabled={index === 0}
                        title="উপরে তুলুন"
                        className="p-1.5 border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-700 transition"
                      >
                        <ArrowUp size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => moveItem(index, 1)}
                        disabled={index === newsList.length - 1}
                        title="নিচে নামান"
                        className="p-1.5 border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-700 transition"
                      >
                        <ArrowDown size={15} />
                      </button>

                      {!isLead && (
                        <button
                          type="button"
                          onClick={() => makeLead(index)}
                          title="১ নম্বর লিড করুন"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition"
                        >
                          <Star size={13} />
                          <span>লিড</span>
                        </button>
                      )}

                      {isTopMode && pinnedIdSet.has(item.id) && (
                        <button
                          type="button"
                          onClick={() => handleQuickTopAction(item.id, 'untop')}
                          disabled={saving}
                          title="টপ নিউজ থেকে সরান (Untop)"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-red-300 bg-red-50 hover:bg-red-600 hover:text-white text-red-700 text-xs font-bold transition"
                        >
                          <X size={13} />
                          <span>Untop</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* All Published News Pool — Instant Top / Untop / Make Lead (Top News Mode) */}
        {isTopMode && (
          <div className="bg-white border border-slate-200 shadow-2xs">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#031662] m-0">
                  সব প্রকাশিত সংবাদ থেকে Top / Untop করুন
                </h2>
                <p className="text-xs text-slate-500 m-0 mt-0.5">
                  যেকোনো সংবাদ খুঁজে ১ ক্লিকে টপ নিউজে যোগ (Top), প্রধান লিড অথবা টপ থেকে সরিয়ে (Untop) দিন।
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={poolSearch}
                  onChange={(e) => setPoolSearch(e.target.value)}
                  placeholder="শিরোনাম বা ক্যাটাগরি খুঁজুন..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#0693FF]"
                />
              </div>
            </div>

            <div className="max-h-[460px] overflow-y-auto divide-y divide-slate-100">
              {filteredPool.map((item) => {
                const isAlreadyTop = pinnedIdSet.has(item.id);
                const rankIndex = savedIds.indexOf(item.id);
                return (
                  <div
                    key={`pool-${item.id}`}
                    className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-16 h-10 shrink-0 bg-slate-100 overflow-hidden border border-slate-200">
                        <SafeImage
                          src={item.featuredImage}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {item.category?.name && (
                            <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5">
                              {item.category.name}
                            </span>
                          )}
                          {isAlreadyTop && (
                            <span className="text-[10px] font-bold bg-[#031662] text-white px-1.5 py-0.5">
                              TOP #{toBn(rankIndex + 1)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-slate-800 m-0 mt-0.5 break-words">
                          {item.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 justify-end">
                      {rankIndex !== 0 && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQuickTopAction(item.id, 'make_lead')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition"
                        >
                          <Star size={12} />
                          <span>লিড (#১)</span>
                        </button>
                      )}

                      {isAlreadyTop ? (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQuickTopAction(item.id, 'untop')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-300 bg-red-50 hover:bg-red-600 hover:text-white text-red-700 text-xs font-bold transition"
                        >
                          <X size={12} />
                          <span>Untop</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQuickTopAction(item.id, 'top')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#0565d6] bg-[#031662] hover:bg-[#0565d6] text-white text-xs font-bold transition"
                        >
                          <Plus size={12} />
                          <span>Top করুন</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
