'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Pencil,
  Trash2,
  ExternalLink,
  Star,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Search,
  Check,
  X,
  Save,
} from 'lucide-react';
import SafeImage from '@/components/safe-image';

interface NewsItem {
  id: string;
  title: string;
  subtitle?: string | null;
  slug: string;
  featuredImage?: string | null;
  categoryId?: string;
  subCategoryId?: string | null;
  category: { id: string; name: string; slug: string };
  subCategory?: { id: string; name: string; slug: string } | null;
  author: { name: string };
  authorTitle?: string | null;
  status: string;
  viewCount: number;
  createdAt: string;
  publishedAt?: string | null;
}

const toBn = (num: number | string) => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bnDigits[parseInt(d)]);
};

const formatWPDate = (dateStr?: string | null) => {
  if (!dateStr) return { date: '—', time: '' };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { date: dateStr, time: '' };
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12 || 12;
  return {
    date: `${yyyy}/${mm}/${dd}`,
    time: `at ${hours}:${mins} ${ampm}`,
  };
};

export default function NewsManagementList() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [publishedCount, setPublishedCount] = useState(0);
  const [draftCount, setDraftCount] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectAllMatching, setSelectAllMatching] = useState(false);
  const [bulkAction, setBulkAction] = useState('');
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);
  const [topNewsIds, setTopNewsIds] = useState<string[]>([]);
  const [topActionId, setTopActionId] = useState<string | null>(null);

  // Quick Edit Modal State
  const [quickEditItem, setQuickEditItem] = useState<NewsItem | null>(null);
  const [quickForm, setQuickForm] = useState({
    title: '',
    subtitle: '',
    categoryId: '',
    status: 'PUBLISHED',
    authorTitle: '',
  });
  const [quickEditSaving, setQuickEditSaving] = useState(false);

  const limit = 15;

  const fetchTopNewsIds = async () => {
    try {
      const res = await fetch('/api/reorder?category=top_news', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.savedIds)) {
        setTopNewsIds(data.savedIds);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch((err) => console.error(err));
    fetchTopNewsIds();
  }, []);

  const fetchNewsList = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        query,
        status: statusFilter,
        categoryId: categoryFilter,
      });

      const res = await fetch(`/api/news?${params}`);
      const data = await res.json();
      if (res.ok) {
        setNews(data.items || []);
        setTotal(data.total || 0);
        setPublishedCount(data.publishedCount || 0);
        setDraftCount(data.draftCount || 0);
      } else {
        console.error('API return error:', data.error);
        setNews([]);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSelectedIds([]);
    setSelectAllMatching(false);
    fetchNewsList();
  }, [page, statusFilter, categoryFilter, query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(searchInput);
    setPage(1);
  };

  const handleTopAction = async (
    newsItem: NewsItem,
    action: 'top' | 'untop' | 'make_lead'
  ) => {
    if (action !== 'untop' && newsItem.status !== 'PUBLISHED') {
      alert('শুধুমাত্র প্রকাশিত (Published) সংবাদই Top বা Lead করা যাবে।');
      return;
    }

    setTopActionId(newsItem.id);
    try {
      const res = await fetch('/api/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: 'top_news',
          action,
          newsId: newsItem.id,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        if (Array.isArray(data.savedIds)) {
          setTopNewsIds(data.savedIds);
        } else {
          await fetchTopNewsIds();
        }
      } else {
        alert(data.error || 'অপারেশন সম্পন্ন করতে সমস্যা হয়েছে।');
      }
    } catch {
      alert('সার্ভারে সমস্যা হয়েছে');
    } finally {
      setTopActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('আপনি কি নিশ্চিত যে পোস্টটি স্থায়ীভাবে মুছে ফেলতে চান?')) return;
    try {
      const res = await fetch(`/api/news/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchNewsList();
      } else {
        const err = await res.json();
        alert(err.error || 'পোস্ট ডিলিট করতে ব্যর্থ হয়েছে।');
      }
    } catch (err) {
      alert('একটি সমস্যা ঘটেছে।');
    }
  };

  const handleBulkDelete = async (deleteAllAcrossPages = false) => {
    const countToDelete = deleteAllAcrossPages ? total : selectedIds.length;
    if (countToDelete === 0) {
      alert('অনুগ্রহ করে অন্তত একটি পোস্ট নির্বাচন করুন।');
      return;
    }

    const confirmMsg = deleteAllAcrossPages
      ? `সতর্কতা! আপনি কি নিশ্চিত যে সব ${toBn(countToDelete)} টি পোস্ট স্থায়ীভাবে মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না!`
      : `নির্বাচিত ${toBn(countToDelete)} টি পোস্ট স্থায়ীভাবে মুছে ফেলতে চান?`;

    if (!confirm(confirmMsg)) return;

    setBulkDeleting(true);
    try {
      const res = await fetch('/api/news', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          deleteAllAcrossPages
            ? {
                deleteAll: true,
                categoryId: categoryFilter || undefined,
                status: statusFilter || undefined,
                query: query || undefined,
              }
            : { ids: selectedIds }
        ),
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedIds([]);
        setSelectAllMatching(false);
        setBulkAction('');
        if (deleteAllAcrossPages || selectedIds.length === news.length) {
          setPage(1);
        }
        await fetchNewsList();
        alert(`সফলভাবে ${toBn(data.deletedCount ?? countToDelete)} টি পোস্ট মুছে ফেলা হয়েছে।`);
      } else {
        alert(data.error || 'পোস্টগুলো মুছে ফেলতে ব্যর্থ হয়েছে।');
      }
    } catch {
      alert('পোস্টগুলো মুছে ফেলার সময় সমস্যা হয়েছে।');
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleBulkApply = async () => {
    if (!selectAllMatching && selectedIds.length === 0) {
      alert('অনুগ্রহ করে অন্তত একটি পোস্ট নির্বাচন করুন।');
      return;
    }
    if (!bulkAction) {
      alert('অনুগ্রহ করে একটি Bulk action নির্বাচন করুন।');
      return;
    }

    if (bulkAction === 'trash') {
      await handleBulkDelete(selectAllMatching);
    } else if (bulkAction === 'publish' || bulkAction === 'draft') {
      const newStatus = bulkAction === 'publish' ? 'PUBLISHED' : 'DRAFT';
      setBulkDeleting(true);
      try {
        for (const id of selectedIds) {
          await fetch(`/api/news/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }),
          });
        }
        setSelectedIds([]);
        setSelectAllMatching(false);
        fetchNewsList();
      } finally {
        setBulkDeleting(false);
      }
    }
  };

  const handleOpenQuickEdit = (item: NewsItem) => {
    setQuickEditItem(item);
    setQuickForm({
      title: item.title,
      subtitle: item.subtitle || '',
      categoryId: item.categoryId || item.category?.id || '',
      status: item.status,
      authorTitle: item.authorTitle || '',
    });
  };

  const handleSaveQuickEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEditItem) return;
    setQuickEditSaving(true);
    try {
      const res = await fetch(`/api/news/${quickEditItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...quickEditItem,
          title: quickForm.title,
          subtitle: quickForm.subtitle,
          categoryId: quickForm.categoryId,
          status: quickForm.status,
          authorTitle: quickForm.authorTitle,
          content: (quickEditItem as any).content || quickForm.title, // retain or fallback
        }),
      });

      if (res.ok) {
        setQuickEditItem(null);
        fetchNewsList();
      } else {
        const err = await res.json();
        alert(err.error || 'Quick edit আপডেট করতে ব্যর্থ হয়েছে।');
      }
    } catch (err) {
      alert('সংবাদ আপডেট করতে সমস্যা হয়েছে।');
    } finally {
      setQuickEditSaving(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === news.length && news.length > 0) {
      setSelectedIds([]);
      setSelectAllMatching(false);
    } else {
      setSelectedIds(news.map((n) => n.id));
      setSelectAllMatching(false);
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectAllMatching(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="bg-[#f0f0f1] min-h-screen font-sans text-[#2c3338] w-full max-w-full overflow-x-hidden p-0 m-0">
      {/* WordPress Top Page Title Bar */}
      <div className="flex items-center justify-between mb-2 pr-2 sm:pr-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-normal text-[#1d2327]">Posts</h1>
          <Link
            href="/admin/news/new"
            className="border border-[#2271b1] text-[#2271b1] hover:bg-[#2271b1] hover:text-white font-semibold text-xs px-2.5 py-0.5 rounded-[3px] bg-[#f6f7f7] transition"
          >
            Add Post
          </Link>
        </div>
      </div>

      {/* WordPress Status Filter Links */}
      <div className="flex items-center gap-1.5 text-xs text-[#50575e] mb-2.5 pr-2 sm:pr-3">
        <button
          type="button"
          onClick={() => {
            setStatusFilter('');
            setPage(1);
          }}
          className={`${
            statusFilter === ''
              ? 'font-bold text-[#000000]'
              : 'text-[#2271b1] hover:text-[#135e96]'
          }`}
        >
          All <span className="text-[#50575e]">({toBn(total)})</span>
        </button>
        <span>|</span>
        <button
          type="button"
          onClick={() => {
            setStatusFilter('PUBLISHED');
            setPage(1);
          }}
          className={`${
            statusFilter === 'PUBLISHED'
              ? 'font-bold text-[#000000]'
              : 'text-[#2271b1] hover:text-[#135e96]'
          }`}
        >
          Published <span className="text-[#50575e]">({toBn(publishedCount)})</span>
        </button>
        <span>|</span>
        <button
          type="button"
          onClick={() => {
            setStatusFilter('DRAFT');
            setPage(1);
          }}
          className={`${
            statusFilter === 'DRAFT'
              ? 'font-bold text-[#000000]'
              : 'text-[#2271b1] hover:text-[#135e96]'
          }`}
        >
          Draft <span className="text-[#50575e]">({toBn(draftCount)})</span>
        </button>
      </div>

      {/* WordPress Table Action Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2 mb-2 text-xs pr-1 sm:pr-2">
        {/* Left Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={bulkAction}
            onChange={(e) => setBulkAction(e.target.value)}
            className="border border-[#8c8f94] bg-white text-[#2c3338] rounded-[3px] px-2 py-0.5 outline-none text-xs"
          >
            <option value="">Bulk actions</option>
            <option value="publish">Publish Selected</option>
            <option value="draft">Move to Draft</option>
            <option value="trash">Move to Trash</option>
          </select>
          <button
            type="button"
            onClick={handleBulkApply}
            className="border border-[#2271b1] bg-[#f6f7f7] text-[#2271b1] hover:bg-[#2271b1] hover:text-white px-2.5 py-0.5 rounded-[3px] transition font-semibold"
          >
            Apply
          </button>

          <select className="border border-[#8c8f94] bg-white text-[#2c3338] rounded-[3px] px-2 py-0.5 outline-none text-xs">
            <option value="">All dates</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="border border-[#8c8f94] bg-white text-[#2c3338] rounded-[3px] px-2 py-0.5 outline-none text-xs"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select className="border border-[#8c8f94] bg-white text-[#2c3338] rounded-[3px] px-2 py-0.5 outline-none text-xs">
            <option value="">All formats</option>
          </select>

          <button
            type="button"
            onClick={() => setPage(1)}
            className="border border-[#2271b1] bg-[#f6f7f7] text-[#2271b1] hover:bg-[#2271b1] hover:text-white px-2.5 py-0.5 rounded-[3px] transition font-semibold"
          >
            Filter
          </button>
        </div>

        {/* Right Search & Pagination */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-1">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder=""
              className="border border-[#8c8f94] bg-white rounded-[3px] px-2 py-0.5 text-xs outline-none focus:border-[#2271b1] w-32 sm:w-40"
            />
            <button
              type="submit"
              className="border border-[#2271b1] bg-[#f6f7f7] text-[#2271b1] hover:bg-[#2271b1] hover:text-white px-2.5 py-0.5 rounded-[3px] transition font-semibold whitespace-nowrap"
            >
              Search Posts
            </button>
          </form>

          {/* Top Pagination Count */}
          <div className="flex items-center gap-1.5 text-xs text-[#50575e]">
            <span>{toBn(total)} items</span>
            <div className="flex items-center gap-0.5 border border-[#8c8f94] bg-white rounded-[3px] px-1 py-0.5">
              <button
                type="button"
                onClick={() => setPage(1)}
                disabled={page === 1}
                className="px-1 text-[#2271b1] disabled:text-[#a7aaad] font-bold"
              >
                «
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="px-1 text-[#2271b1] disabled:text-[#a7aaad] font-bold"
              >
                ‹
              </button>
              <span className="px-1 font-semibold text-[#1d2327]">
                {toBn(page)} of {toBn(totalPages)}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="px-1 text-[#2271b1] disabled:text-[#a7aaad] font-bold"
              >
                ›
              </button>
              <button
                type="button"
                onClick={() => setPage(totalPages)}
                disabled={page === totalPages}
                className="px-1 text-[#2271b1] disabled:text-[#a7aaad] font-bold"
              >
                »
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Smart Bulk Selection & Delete All Banner */}
      {(selectedIds.length > 0 || selectAllMatching) && (
        <div className="mb-2 mr-1 sm:mr-2 bg-red-50 border border-red-200 px-3 py-2 rounded-[3px] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[#1d2327]">
            {selectAllMatching ? (
              <span className="font-bold text-red-700">
                সব {toBn(total)} টি পোস্ট একসাথে নির্বাচিত হয়েছে।
              </span>
            ) : (
              <>
                <span className="font-semibold">
                  এই পেজের {toBn(selectedIds.length)} টি পোস্ট নির্বাচিত হয়েছে।
                </span>
                {selectedIds.length === news.length && total > news.length && (
                  <button
                    type="button"
                    onClick={() => setSelectAllMatching(true)}
                    className="text-[#2271b1] hover:underline font-bold cursor-pointer"
                  >
                    সব {toBn(total)} টি পোস্ট একসাথে সিলেক্ট করুন
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectedIds([]);
                setSelectAllMatching(false);
              }}
              className="text-[#50575e] hover:text-black underline cursor-pointer"
            >
              বাতিল করুন
            </button>
          </div>

          <button
            type="button"
            disabled={bulkDeleting}
            onClick={() => handleBulkDelete(selectAllMatching)}
            className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold px-3 py-1 rounded-[3px] transition cursor-pointer"
          >
            <Trash2 size={13} />
            <span>
              {bulkDeleting
                ? 'ডিলিট হচ্ছে...'
                : selectAllMatching
                  ? `সব ${toBn(total)} টি পোস্ট ডিলিট করুন`
                  : `নির্বাচিত ${toBn(selectedIds.length)} টি ডিলিট করুন`}
            </span>
          </button>
        </div>
      )}

      {/* WordPress Main Table */}
      <div className="bg-white border border-[#c3c4c7] shadow-2xs rounded-[2px] overflow-hidden w-full border-r-0 rounded-r-none">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs text-[#2c3338] min-w-[760px]">
            <thead>
              <tr className="border-b border-[#c3c4c7] bg-white font-bold text-[#1d2327]">
                <th className="p-2 w-8 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === news.length && news.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded-[2px] border-[#8c8f94]"
                  />
                </th>
                <th className="p-2 font-bold cursor-pointer hover:text-[#2271b1] min-w-[200px]">
                  Title ⇅
                </th>
                <th className="p-2 font-bold min-w-[100px]">Secondary Title</th>
                <th className="p-2 font-bold min-w-[110px]">Author</th>
                <th className="p-2 font-bold min-w-[100px]">Categories</th>
                <th className="p-2 w-10 text-center font-bold">💬 ⇅</th>
                <th className="p-2 font-bold cursor-pointer hover:text-[#2271b1] min-w-[130px]">
                  Date ⇅
                </th>
                <th className="p-2 w-24 text-center font-bold">Image</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-[#50575e]">
                    Loading Posts...
                  </td>
                </tr>
              ) : news.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-[#50575e]">
                    No posts found.
                  </td>
                </tr>
              ) : (
                news.map((item, idx) => {
                  const isChecked = selectedIds.includes(item.id);
                  const isHovered = hoveredRowId === item.id;
                  const categoriesText = [item.category?.name, item.subCategory?.name]
                    .filter(Boolean)
                    .join(', ');
                  const formatted = formatWPDate(item.publishedAt || item.createdAt);
                  const authorDisplay = item.authorTitle || item.author?.name || 'সম্পাদক ও প্রকাশক';

                  return (
                    <tr
                      key={item.id}
                      onMouseEnter={() => setHoveredRowId(item.id)}
                      onMouseLeave={() => setHoveredRowId(null)}
                      className={`border-b border-[#f0f0f1] transition ${
                        idx % 2 === 1 ? 'bg-[#f6f7f7]' : 'bg-white'
                      } ${isChecked ? 'bg-[#f0f6fc]' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="p-2 text-center align-top pt-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectOne(item.id)}
                          className="rounded-[2px] border-[#8c8f94]"
                        />
                      </td>

                      {/* Title & Row Actions */}
                      <td className="p-2 align-top space-y-1">
                        {(() => {
                          const topIdx = topNewsIds.indexOf(item.id);
                          const isTop = topIdx !== -1;
                          const isLead = topIdx === 0;
                          const isBusy = topActionId === item.id;
                          return (
                            <>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {isLead ? (
                                  <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded-[2px]">
                                    ★ লিড (#১)
                                  </span>
                                ) : isTop ? (
                                  <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold bg-[#031662] text-white rounded-[2px]">
                                    TOP #{toBn(topIdx + 1)}
                                  </span>
                                ) : null}
                                <Link
                                  href={`/admin/news/${item.id}/edit`}
                                  className="font-bold text-[#2271b1] hover:text-[#135e96] text-[13px] leading-snug"
                                >
                                  {item.title}
                                </Link>
                              </div>

                              {/* WordPress Row Action Links on Hover / Always visible on mobile */}
                              <div
                                className={`flex flex-wrap items-center gap-1.5 text-[11px] text-[#a7aaad] transition-opacity ${
                                  isHovered || isTop ? 'opacity-100' : 'opacity-100 md:opacity-0 group-hover:opacity-100'
                                }`}
                              >
                                <Link
                                  href={`/admin/news/${item.id}/edit`}
                                  className="text-[#2271b1] hover:text-[#135e96]"
                                >
                                  Edit
                                </Link>
                                <span>|</span>
                                <button
                                  type="button"
                                  onClick={() => handleOpenQuickEdit(item)}
                                  className="text-[#2271b1] hover:text-[#135e96]"
                                >
                                  Quick Edit
                                </button>
                                <span>|</span>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  className="text-[#b32d2e] hover:text-[#8a2424]"
                                >
                                  Trash
                                </button>
                                <span>|</span>
                                <Link
                                  href={`/${item.category?.slug || 'news'}/${item.id}`}
                                  target="_blank"
                                  className="text-[#2271b1] hover:text-[#135e96]"
                                >
                                  View
                                </Link>
                                {item.status === 'PUBLISHED' && (
                                  <>
                                    <span>|</span>
                                    {isTop ? (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleTopAction(item, 'untop')}
                                        className="text-red-600 font-bold hover:underline disabled:opacity-50"
                                      >
                                        {isBusy ? '...' : '✕ Untop'}
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleTopAction(item, 'top')}
                                        className="text-[#031662] font-bold hover:underline disabled:opacity-50"
                                      >
                                        {isBusy ? '...' : '📌 Top করুন'}
                                      </button>
                                    )}
                                    {!isLead && (
                                      <>
                                        <span>|</span>
                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          onClick={() => handleTopAction(item, 'make_lead')}
                                          className="text-[#d69e2e] font-bold hover:underline disabled:opacity-50"
                                        >
                                          ⭐ লিড (#১)
                                        </button>
                                      </>
                                    )}
                                  </>
                                )}
                              </div>
                            </>
                          );
                        })()}
                      </td>

                      {/* Secondary Title */}
                      <td className="p-2 align-top text-[#50575e]">
                        {item.subtitle || '—'}
                      </td>

                      {/* Author */}
                      <td className="p-2 align-top text-[#2271b1] hover:text-[#135e96] whitespace-pre-line leading-tight">
                        {authorDisplay}
                      </td>

                      {/* Categories */}
                      <td className="p-2 align-top text-[#2271b1] hover:text-[#135e96]">
                        {categoriesText || 'Uncategorized'}
                      </td>

                      {/* Comment */}
                      <td className="p-2 align-top text-center text-[#50575e]">
                        —
                      </td>

                      {/* Date */}
                      <td className="p-2 align-top text-[#50575e] leading-tight">
                        <div className="font-normal text-[#2c3338]">
                          {item.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                        </div>
                        <div className="text-[11px] text-[#50575e]">
                          {formatted.date}
                        </div>
                        {formatted.time && (
                          <div className="text-[11px] text-[#50575e]">
                            {formatted.time}
                          </div>
                        )}
                      </td>

                      {/* Image Thumbnail */}
                      <td className="p-2 align-top text-center">
                        {item.featuredImage ? (
                          <div className="w-16 h-11 rounded-[2px] overflow-hidden border border-[#c3c4c7] bg-[#f0f0f1] mx-auto">
                            <img
                              src={item.featuredImage}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <span className="text-[#a7aaad] text-[11px]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Table Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 mt-2 text-xs pr-1 sm:pr-2">
        <div className="flex items-center gap-1.5">
          <select
            value={bulkAction}
            onChange={(e) => setBulkAction(e.target.value)}
            className="border border-[#8c8f94] bg-white text-[#2c3338] rounded-[3px] px-2 py-0.5 outline-none text-xs"
          >
            <option value="">Bulk actions</option>
            <option value="publish">Publish Selected</option>
            <option value="draft">Move to Draft</option>
            <option value="trash">Move to Trash</option>
          </select>
          <button
            type="button"
            onClick={handleBulkApply}
            className="border border-[#2271b1] bg-[#f6f7f7] text-[#2271b1] hover:bg-[#2271b1] hover:text-white px-2.5 py-0.5 rounded-[3px] transition font-semibold"
          >
            Apply
          </button>
        </div>

        {/* Bottom Pagination */}
        <div className="flex items-center gap-2 text-xs text-[#50575e]">
          <span>{toBn(total)} items</span>
          <div className="flex items-center gap-0.5 border border-[#8c8f94] bg-white rounded-[3px] px-1 py-0.5">
            <button
              type="button"
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="px-1 text-[#2271b1] disabled:text-[#a7aaad] font-bold"
            >
              «
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="px-1 text-[#2271b1] disabled:text-[#a7aaad] font-bold"
            >
              ‹
            </button>
            <span className="px-1.5 font-semibold text-[#1d2327]">
              {toBn(page)} of {toBn(totalPages)}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="px-1 text-[#2271b1] disabled:text-[#a7aaad] font-bold"
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="px-1 text-[#2271b1] disabled:text-[#a7aaad] font-bold"
            >
              »
            </button>
          </div>
        </div>
      </div>

      {/* Quick Edit Modal */}
      {quickEditItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#c3c4c7] rounded-sm shadow-xl max-w-xl w-full p-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-[#dcdcde] mb-3">
              <h2 className="text-sm font-bold text-[#1d2327]">QUICK EDIT</h2>
              <button
                type="button"
                onClick={() => setQuickEditItem(null)}
                className="text-gray-500 hover:text-red-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveQuickEdit} className="space-y-3">
              <div>
                <label className="block font-bold mb-1 text-[#2c3338]">Title (শিরোনাম)</label>
                <input
                  type="text"
                  value={quickForm.title}
                  onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })}
                  required
                  className="w-full border border-[#8c8f94] p-1.5 rounded-[3px] text-xs outline-none focus:border-[#2271b1]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-[#2c3338]">Secondary Title (উপ-শিরোনাম)</label>
                <input
                  type="text"
                  value={quickForm.subtitle}
                  onChange={(e) => setQuickForm({ ...quickForm, subtitle: e.target.value })}
                  className="w-full border border-[#8c8f94] p-1.5 rounded-[3px] text-xs outline-none focus:border-[#2271b1]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-[#2c3338]">Category (ক্যাটাগরি)</label>
                  <select
                    value={quickForm.categoryId}
                    onChange={(e) => setQuickForm({ ...quickForm, categoryId: e.target.value })}
                    required
                    className="w-full border border-[#8c8f94] p-1.5 rounded-[3px] text-xs outline-none focus:border-[#2271b1]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1 text-[#2c3338]">Status (স্ট্যাটাস)</label>
                  <select
                    value={quickForm.status}
                    onChange={(e) => setQuickForm({ ...quickForm, status: e.target.value })}
                    className="w-full border border-[#8c8f94] p-1.5 rounded-[3px] text-xs outline-none focus:border-[#2271b1]"
                  >
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 text-[#2c3338]">Author Title (রিপোর্টার/লেখকের পদবি)</label>
                <input
                  type="text"
                  value={quickForm.authorTitle}
                  onChange={(e) => setQuickForm({ ...quickForm, authorTitle: e.target.value })}
                  placeholder="যেমন: সম্পাদক ও প্রকাশক / বিশেষ প্রতিনিধি"
                  className="w-full border border-[#8c8f94] p-1.5 rounded-[3px] text-xs outline-none focus:border-[#2271b1]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#dcdcde]">
                <button
                  type="button"
                  onClick={() => setQuickEditItem(null)}
                  className="border border-[#8c8f94] px-3 py-1 rounded-[3px] hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={quickEditSaving}
                  className="bg-[#2271b1] hover:bg-[#135e96] text-white px-4 py-1 rounded-[3px] font-semibold transition"
                >
                  {quickEditSaving ? 'Saving...' : 'Update Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
