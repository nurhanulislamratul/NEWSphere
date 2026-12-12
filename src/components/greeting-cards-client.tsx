'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Download, 
  Share2, 
  User, 
  Check, 
  ChevronRight, 
  MessageSquare, 
  Copy,
  Camera,
  RefreshCw,
  Briefcase,
  Trash2,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ImageIcon,
  Sparkles
} from 'lucide-react';

export default function GreetingCardsClient() {
  // Tab State: 'card' (শুভেচ্ছা কার্ড) | 'frame' (পিকচার ফ্রেম)
  const [activeTab, setActiveTab] = useState<'card' | 'frame'>('card');

  // ================= TAB 1: GREETING CARD STATES =================
  const cardRef = useRef<HTMLDivElement>(null);
  const [userName, setUserName] = useState('');
  const [userDesignation, setUserDesignation] = useState('');
  const [senderImage, setSenderImage] = useState<string>('');
  const [photoZoom, setPhotoZoom] = useState<number>(1);
  const [photoY, setPhotoY] = useState<number>(0);
  const [photoX, setPhotoX] = useState<number>(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  // ================= TAB 2: PICTURE FRAME STATES =================
  const pictureFrameRef = useRef<HTMLDivElement>(null);
  const [frameImage, setFrameImage] = useState<string>('');
  const [frameZoom, setFrameZoom] = useState<number>(1);
  const [frameY, setFrameY] = useState<number>(0);
  const [frameX, setFrameX] = useState<number>(0);
  const [isDownloadingFrame, setIsDownloadingFrame] = useState(false);

  // Upload Handlers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSenderImage(event.target.result as string);
          setPhotoZoom(1);
          setPhotoY(0);
          setPhotoX(0);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFrameImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFrameImage(event.target.result as string);
          setFrameZoom(1);
          setFrameY(0);
          setFrameX(0);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Reset Handlers
  const handleResetCard = () => {
    setSenderImage('');
    setPhotoZoom(1);
    setPhotoY(0);
    setPhotoX(0);
    setUserName('');
    setUserDesignation('');
  };

  const handleResetFrame = () => {
    setFrameImage('');
    setFrameZoom(1);
    setFrameY(0);
    setFrameX(0);
  };

  // Tab 1 Zoom & Shift Handlers
  const handleZoomIn = () => setPhotoZoom((prev) => Math.min(prev + 0.1, 3.0));
  const handleZoomOut = () => setPhotoZoom((prev) => Math.max(prev - 0.1, 0.5));
  const handleMoveUp = () => setPhotoY((prev) => Math.max(prev - 5, -80));
  const handleMoveDown = () => setPhotoY((prev) => Math.min(prev + 5, 80));
  const handleMoveLeft = () => setPhotoX((prev) => Math.max(prev - 5, -80));
  const handleMoveRight = () => setPhotoX((prev) => Math.min(prev + 5, 80));
  const handleAdjustReset = () => {
    setPhotoZoom(1);
    setPhotoY(0);
    setPhotoX(0);
  };

  // Tab 2 Zoom & Shift Handlers
  const handleFrameZoomIn = () => setFrameZoom((prev) => Math.min(prev + 0.1, 3.0));
  const handleFrameZoomOut = () => setFrameZoom((prev) => Math.max(prev - 0.1, 0.5));
  const handleFrameMoveUp = () => setFrameY((prev) => Math.max(prev - 5, -120));
  const handleFrameMoveDown = () => setFrameY((prev) => Math.min(prev + 5, 120));
  const handleFrameMoveLeft = () => setFrameX((prev) => Math.max(prev - 5, -120));
  const handleFrameMoveRight = () => setFrameX((prev) => Math.min(prev + 5, 120));
  const handleFrameAdjustReset = () => {
    setFrameZoom(1);
    setFrameY(0);
    setFrameX(0);
  };

  // Download Card 1
  const downloadCard = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);

    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(cardRef.current, {
        quality: 1.0,
        pixelRatio: 3,
        cacheBust: true,
      });

      const link = document.createElement('a');
      link.download = `NEWSphere-GreetingCard-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Download error:', err);
      alert('ইমেজ ডাউনলোড করতে সমস্যা হয়েছে। দয়া করে একটি স্ক্রিনশট নিন অথবা পুনরায় চেষ্টা করুন।');
    } finally {
      setIsDownloading(false);
    }
  };

  // Download Card 2 (Picture Frame)
  const downloadPictureFrame = async () => {
    if (!pictureFrameRef.current) return;
    setIsDownloadingFrame(true);

    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(pictureFrameRef.current, {
        quality: 1.0,
        pixelRatio: 3,
        cacheBust: true,
      });

      const link = document.createElement('a');
      link.download = `NEWSphere-PictureFrame-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Download error:', err);
      alert('ইমেজ ডাউনলোড করতে সমস্যা হয়েছে। দয়া করে একটি স্ক্রিনশট নিন অথবা পুনরায় চেষ্টা করুন।');
    } finally {
      setIsDownloadingFrame(false);
    }
  };

  // Share Actions
  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `NEWSphere অফিশিয়াল শুভেচ্ছা কার্ড:\nশুভেচ্ছা ও অভিনন্দন\n- ${userName || 'NEWSphere'}\n\nনিজের শুভেচ্ছা কার্ড বানিয়ে শেয়ার করুন: ${window.location.href}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleShareFacebook = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-12 pt-3 sm:pt-6">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 font-semibold px-1">
          <Link href="/" className="hover:text-red-600 transition-colors">হোম</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="text-slate-900 font-extrabold truncate">শুভেচ্ছা কার্ড জেনারেটর</span>
        </nav>

        {/* Page Header */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-1.5 sm:space-y-3">
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-snug">
              NEWSphere-এর শুভেচ্ছা কার্ড ও ফটো ফ্রেম
            </h1>
            <p className="text-xs sm:text-base text-slate-600 font-medium leading-relaxed">
              আপনার পছন্দের ছবি আপলোড করুন, নাম ও পদবী লিখুন এবং ১-ক্লিকে হাই-কোয়ালিটি অফিশিয়াল এইচডি কার্ড ফ্রেম ডাউনলোড করুন।
            </p>
          </div>
        </div>

        {/* Tool Navigation Tabs */}
        <div className="flex items-center justify-center p-1.5 bg-slate-200/70 rounded-2xl max-w-xl mx-auto shadow-inner">
          <button
            onClick={() => setActiveTab('card')}
            className={`flex-1 py-2.5 sm:py-3 px-4 rounded-xl text-xs sm:text-base font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'card' 
                ? 'bg-white text-[#e51a24] shadow-md scale-[1.01]' 
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{ fontFamily: 'Bangla, sans-serif' }}
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#e51a24]" />
            শুভেচ্ছা কার্ড মেকার
          </button>
          
          <button
            onClick={() => setActiveTab('frame')}
            className={`flex-1 py-2.5 sm:py-3 px-4 rounded-xl text-xs sm:text-base font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'frame' 
                ? 'bg-white text-[#e51a24] shadow-md scale-[1.01]' 
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/50'
            }`}
            style={{ fontFamily: 'Bangla, sans-serif' }}
          >
            <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#e51a24]" />
            পিকচার ফটো ফ্রেম মেকার
          </button>
        </div>

        {/* ==================== TAB 1: GREETING CARD TOOL ==================== */}
        {activeTab === 'card' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
            
            {/* Left Controls Panel (5 Cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200/80 shadow-xs space-y-4 sm:space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 sm:pb-4">
                <div>
                  <h2 
                    className="text-slate-900 font-bold"
                    style={{ 
                      fontFamily: 'Bangla, sans-serif', 
                      fontSize: 'clamp(18px, 4vw, 21px)', 
                      lineHeight: '1.3', 
                      letterSpacing: '-0.2px' 
                    }}
                  >
                    কার্ড কাস্টমাইজেশন
                  </h2>
                  <p 
                    className="text-slate-500 font-medium mt-0.5 text-xs sm:text-sm"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  >
                    নিচের ফিল্ডগুলো পূরণ করুন
                  </p>
                </div>

                {(senderImage || userName || userDesignation) && (
                  <button
                    onClick={handleResetCard}
                    className="text-slate-600 hover:text-red-600 font-bold flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl hover:bg-red-50 transition border border-slate-200 hover:border-red-200 text-xs sm:text-sm"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600" />
                    রিসেট
                  </button>
                )}
              </div>

              {/* Step 1: Upload Photo */}
              <div className="space-y-2.5">
                <label 
                  className="text-slate-800 flex items-center gap-2 font-bold"
                  style={{ 
                    fontFamily: 'Bangla, sans-serif', 
                    fontSize: 'clamp(17px, 3.8vw, 21px)', 
                    lineHeight: '1.3', 
                    letterSpacing: '-0.2px' 
                  }}
                >
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-[11px] sm:text-xs font-bold shrink-0">১</span>
                  আপনার ছবি আপলোড করুন <span className="text-red-600">*</span>
                </label>
                
                <div className="relative group">
                  <label className="cursor-pointer block w-full rounded-xl sm:rounded-2xl border-2 border-dashed border-slate-300 hover:border-red-500 bg-slate-50/50 hover:bg-red-50/20 p-4 sm:p-6 text-center transition-all duration-200">
                    
                    {senderImage ? (
                      <div className="flex flex-col items-center justify-center space-y-2.5">
                        <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-md aspect-square" style={{ borderRadius: '50%' }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={senderImage} 
                            alt="Uploaded preview" 
                            className="w-full h-full object-cover transition-transform duration-100" 
                            style={{ 
                              borderRadius: '50%', 
                              objectFit: 'cover',
                              objectPosition: 'top center',
                              transform: `scale(${photoZoom}) translate(${photoX}px, ${photoY}px)`,
                              transformOrigin: 'top center'
                            }}
                          />
                        </div>
                        <div 
                          className="inline-flex items-center gap-1.5 px-3 py-1 sm:py-1.5 rounded-full bg-white text-slate-800 font-bold shadow-xs border border-slate-200 text-xs sm:text-sm"
                          style={{ fontFamily: 'Bangla, sans-serif' }}
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-red-600" />
                          ছবি পরিবর্তন করুন
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-2 sm:py-3 space-y-2">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Camera className="w-6 h-6 sm:w-7 sm:h-7" />
                        </div>
                        <div className="space-y-0.5">
                          <span 
                            className="text-slate-900 block font-bold text-sm sm:text-lg"
                            style={{ fontFamily: 'Bangla, sans-serif' }}
                          >
                            ছবি সিলেক্ট করতে ক্লিক করুন
                          </span>
                          <span 
                            className="text-slate-500 block text-xs"
                            style={{ fontFamily: 'Bangla, sans-serif' }}
                          >
                            PNG, JPG বা JPEG ফাইল সাপোর্ট করবে
                          </span>
                        </div>
                      </div>
                    )}

                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      className="hidden" 
                    />
                  </label>
                </div>

                {/* Photo Position & Zoom Adjustment Controls */}
                {senderImage && (
                  <div className="bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs sm:text-sm text-slate-800 font-bold" style={{ fontFamily: 'Bangla, sans-serif' }}>
                      <span>ছবি জুম ও মাথা/পজিশন এডজাস্ট করুন:</span>
                      <span className="text-red-600 font-mono font-bold">{Math.round(photoZoom * 100)}%</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleZoomOut}
                        title="Zoom Out"
                        className="p-2 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      
                      <input
                        type="range"
                        min="0.5"
                        max="3.0"
                        step="0.05"
                        value={photoZoom}
                        onChange={(e) => setPhotoZoom(parseFloat(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-600"
                      />

                      <button
                        type="button"
                        onClick={handleZoomIn}
                        title="Zoom In"
                        className="p-2 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                      <span className="text-xs text-slate-600 font-bold" style={{ fontFamily: 'Bangla, sans-serif' }}>
                        ছবি ডানে/বামে/উপরে সরান:
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={handleMoveLeft}
                          title="Move Left"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleMoveUp}
                          title="Move Up"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleMoveDown}
                          title="Move Down"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleMoveRight}
                          title="Move Right"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleAdjustReset}
                          title="Reset Position"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-red-600 transition ml-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                )}
              </div>

              {/* Step 2: Input Name */}
              <div className="space-y-2">
                <label 
                  className="text-slate-800 flex items-center gap-2 font-bold"
                  style={{ 
                    fontFamily: 'Bangla, sans-serif', 
                    fontSize: 'clamp(17px, 3.8vw, 21px)', 
                    lineHeight: '1.3', 
                    letterSpacing: '-0.2px' 
                  }}
                >
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-[11px] sm:text-xs font-bold shrink-0">২</span>
                  আপনার নাম লিখুন <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="যেমন: মোহাম্মদ আব্দুল্লাহ"
                    className="w-full pl-9 sm:pl-11 pr-3 sm:pr-4 py-2.5 sm:py-3.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition bg-slate-50/40 focus:bg-white placeholder:text-slate-400 text-sm sm:text-base"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  />
                </div>
              </div>

              {/* Step 3: Input Designation (Optional) */}
              <div className="space-y-2">
                <label 
                  className="text-slate-800 flex items-center gap-2 font-bold"
                  style={{ 
                    fontFamily: 'Bangla, sans-serif', 
                    fontSize: 'clamp(17px, 3.8vw, 21px)', 
                    lineHeight: '1.3', 
                    letterSpacing: '-0.2px' 
                  }}
                >
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-[11px] sm:text-xs font-bold shrink-0">৩</span>
                  আপনার পদবী লিখুন <span className="text-slate-400 text-xs font-normal">(ঐচ্ছিক)</span>
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userDesignation}
                    onChange={(e) => setUserDesignation(e.target.value)}
                    placeholder="যেমন: ব্যবস্থাপনা পরিচালক / সমাজসেবক"
                    className="w-full pl-9 sm:pl-11 pr-3 sm:pr-4 py-2.5 sm:py-3.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition bg-slate-50/40 focus:bg-white placeholder:text-slate-400 text-sm sm:text-base"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  />
                </div>
              </div>

              <div 
                className="pt-2.5 border-t border-slate-100 flex items-center gap-1.5 sm:gap-2 text-slate-600 font-medium text-xs sm:text-sm"
                style={{ fontFamily: 'Bangla, sans-serif' }}
              >
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
                আপনার সকল আপলোডকৃত ফাইল ও তথ্য গোপনীয় থাকবে।
              </div>

            </div>

            {/* Right Live Preview Panel (7 Cols) */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 lg:sticky lg:top-20">
              
              <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200/80 shadow-lg space-y-4 sm:space-y-6">
                
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5 sm:gap-2">
                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    লাইভ কার্ড প্রিভিউ
                  </span>
                  <span className="px-2.5 py-0.5 sm:py-1 rounded-full bg-slate-100 text-slate-700 font-mono text-[10px] sm:text-xs font-bold">
                    1:1 HD Standard
                  </span>
                </div>

                {/* CARD CANVAS TARGET */}
                <div className="w-full flex justify-center bg-slate-100/70 p-2 sm:p-6 rounded-xl sm:rounded-2xl border border-slate-200/60">
                  <div 
                    ref={cardRef}
                    className="w-full max-w-[460px] aspect-square relative overflow-hidden bg-white shadow-2xl rounded-lg sm:rounded-xl select-none font-sans"
                    style={{ boxSizing: 'border-box' }}
                  >
                    
                    {/* Base Template Image */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src="/greeting-card-frame.jpg" 
                      alt="NEWSphere Greeting Card Base Template" 
                      className="w-full h-full object-cover absolute inset-0 z-0"
                    />

                    {/* Circular User Photo Container with Crisp Red Border Overlay Ring */}
                    <div 
                      className="absolute top-[35.5%] left-1/2 -translate-x-1/2 w-[40.5%] aspect-square rounded-full z-10 flex items-center justify-center pointer-events-none" 
                      style={{ aspectRatio: '1 / 1' }}
                    >
                      {/* Inner Photo Circle Mask */}
                      <div 
                        className="w-full h-full rounded-full overflow-hidden flex items-center justify-center"
                        style={{ 
                          borderRadius: '50%', 
                          clipPath: 'circle(50% at 50% 50%)',
                          WebkitClipPath: 'circle(50% at 50% 50%)',
                          aspectRatio: '1 / 1' 
                        }}
                      >
                        {senderImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img 
                            src={senderImage} 
                            alt="User Photo" 
                            className="w-full h-full object-cover rounded-full transition-transform duration-100"
                            style={{ 
                              borderRadius: '50%', 
                              clipPath: 'circle(50% at 50% 50%)',
                              WebkitClipPath: 'circle(50% at 50% 50%)',
                              objectFit: 'cover', 
                              objectPosition: 'top center',
                              width: '100%', 
                              height: '100%',
                              transform: `scale(${photoZoom}) translate(${photoX}px, ${photoY}px)`,
                              transformOrigin: 'top center'
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-white/40 backdrop-blur-xs flex flex-col items-center justify-center text-slate-600 p-1.5 sm:p-2 text-center" style={{ borderRadius: '50%' }}>
                            <User size={36} className="text-slate-500 mb-0.5 sm:mb-1 opacity-70" />
                            <span className="text-[9px] sm:text-[11px] font-bold text-slate-700 leading-tight">ছবি আপলোড করুন</span>
                          </div>
                        )}
                      </div>

                      {/* Crisp 360-degree Red Border Ring Overlay */}
                      <div 
                        className="absolute inset-0 rounded-full border-2 border-[#e51a24] pointer-events-none z-20"
                        style={{ borderRadius: '50%' }}
                      />
                    </div>

                    {/* User Name Overlay (Only rendered when user types name) */}
                    {userName ? (
                      <div className="absolute top-[77%] left-1/2 -translate-x-1/2 z-20 text-center w-[88%] flex items-center justify-center pointer-events-none">
                        <div 
                          className="text-black font-black text-sm sm:text-2xl tracking-tight max-w-full truncate"
                          style={{ fontFamily: 'Bangla, sans-serif' }}
                        >
                          {userName}
                        </div>
                      </div>
                    ) : null}

                    {/* User Designation Overlay (Only rendered when user types designation) */}
                    {userDesignation ? (
                      <div className="absolute top-[83.2%] left-1/2 -translate-x-1/2 z-20 text-center w-[88%] flex items-center justify-center pointer-events-none">
                        <div 
                          className="text-black font-bold text-[10px] sm:text-base tracking-tight max-w-full truncate opacity-90"
                          style={{ fontFamily: 'Bangla, sans-serif' }}
                        >
                          {userDesignation}
                        </div>
                      </div>
                    ) : null}

                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5 sm:space-y-3">
                  <button
                    onClick={downloadCard}
                    disabled={isDownloading}
                    className="w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-[#e51a24] hover:bg-red-700 text-white font-extrabold text-sm sm:text-base shadow-md shadow-red-600/20 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] disabled:opacity-50"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  >
                    {isDownloading ? (
                      <>
                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ইমেজ প্রসেসিং হচ্ছে...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        ডাউনলোড করুন
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                    <button
                      onClick={handleShareWhatsApp}
                      className="py-2.5 sm:py-3 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs whitespace-nowrap"
                      style={{ fontFamily: 'Bangla, sans-serif' }}
                    >
                      <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> হোয়াটসঅ্যাপ
                    </button>

                    <button
                      onClick={handleShareFacebook}
                      className="py-2.5 sm:py-3 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs whitespace-nowrap"
                      style={{ fontFamily: 'Bangla, sans-serif' }}
                    >
                      <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> ফেসবুক
                    </button>

                    <button
                      onClick={handleCopyLink}
                      className="py-2.5 sm:py-3 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 border border-slate-200 transition whitespace-nowrap"
                      style={{ fontFamily: 'Bangla, sans-serif' }}
                    >
                      {copied ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" />}
                      {copied ? 'কপি হয়েছে' : 'লিংক কপি'}
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==================== TAB 2: PICTURE FRAME TOOL ==================== */}
        {activeTab === 'frame' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
            
            {/* Left Controls Panel (5 Cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200/80 shadow-xs space-y-4 sm:space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 sm:pb-4">
                <div>
                  <h2 
                    className="text-slate-900 font-bold"
                    style={{ 
                      fontFamily: 'Bangla, sans-serif', 
                      fontSize: 'clamp(18px, 4vw, 21px)', 
                      lineHeight: '1.3', 
                      letterSpacing: '-0.2px' 
                    }}
                  >
                    পিকচার ফটো ফ্রেম
                  </h2>
                  <p 
                    className="text-slate-500 font-medium mt-0.5 text-xs sm:text-sm"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  >
                    আপনার ছবি দিয়ে সরাসরি ফ্রেম তৈরি করুন
                  </p>
                </div>

                {frameImage && (
                  <button
                    onClick={handleResetFrame}
                    className="text-slate-600 hover:text-red-600 font-bold flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl hover:bg-red-50 transition border border-slate-200 hover:border-red-200 text-xs sm:text-sm"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600" />
                    রিসেট
                  </button>
                )}
              </div>

              {/* Step 1: Upload Full Photo */}
              <div className="space-y-2.5">
                <label 
                  className="text-slate-800 flex items-center gap-2 font-bold"
                  style={{ 
                    fontFamily: 'Bangla, sans-serif', 
                    fontSize: 'clamp(17px, 3.8vw, 21px)', 
                    lineHeight: '1.3', 
                    letterSpacing: '-0.2px' 
                  }}
                >
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-[11px] sm:text-xs font-bold shrink-0">১</span>
                  আপনার মূল ছবি আপলোড করুন <span className="text-red-600">*</span>
                </label>
                
                <div className="relative group">
                  <label className="cursor-pointer block w-full rounded-xl sm:rounded-2xl border-2 border-dashed border-slate-300 hover:border-red-500 bg-slate-50/50 hover:bg-red-50/20 p-4 sm:p-6 text-center transition-all duration-200">
                    
                    {frameImage ? (
                      <div className="flex flex-col items-center justify-center space-y-2.5">
                        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-slate-200 shadow-md aspect-square">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={frameImage} 
                            alt="Uploaded preview" 
                            className="w-full h-full object-cover transition-transform duration-100" 
                            style={{ 
                              objectFit: 'cover',
                              objectPosition: 'top center',
                              transform: `scale(${frameZoom}) translate(${frameX}px, ${frameY}px)`,
                              transformOrigin: 'center'
                            }}
                          />
                        </div>
                        <div 
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-800 font-bold shadow-xs border border-slate-200 text-xs sm:text-sm"
                          style={{ fontFamily: 'Bangla, sans-serif' }}
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-red-600" />
                          ছবি পরিবর্তন করুন
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-4 sm:py-6 space-y-2">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <ImageIcon className="w-7 h-7 sm:w-8 sm:h-8" />
                        </div>
                        <div className="space-y-0.5">
                          <span 
                            className="text-slate-900 block font-bold text-sm sm:text-lg"
                            style={{ fontFamily: 'Bangla, sans-serif' }}
                          >
                            ছবি সিলেক্ট করতে ক্লিক করুন
                          </span>
                          <span 
                            className="text-slate-500 block text-xs"
                            style={{ fontFamily: 'Bangla, sans-serif' }}
                          >
                            PNG, JPG বা JPEG ফাইল সাপোর্ট করবে
                          </span>
                        </div>
                      </div>
                    )}

                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFrameImageUpload} 
                      className="hidden" 
                    />
                  </label>
                </div>

                {/* Photo Zoom & Position Adjustment Controls */}
                {frameImage && (
                  <div className="bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs sm:text-sm text-slate-800 font-bold" style={{ fontFamily: 'Bangla, sans-serif' }}>
                      <span>ছবি জুম ও পজিশন এডজাস্ট করুন:</span>
                      <span className="text-red-600 font-mono font-bold">{Math.round(frameZoom * 100)}%</span>
                    </div>
                    
                    {/* Zoom Slider */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleFrameZoomOut}
                        title="Zoom Out"
                        className="p-2 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      
                      <input
                        type="range"
                        min="0.5"
                        max="3.0"
                        step="0.05"
                        value={frameZoom}
                        onChange={(e) => setFrameZoom(parseFloat(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-600"
                      />

                      <button
                        type="button"
                        onClick={handleFrameZoomIn}
                        title="Zoom In"
                        className="p-2 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Direction Shift Controls */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                      <span className="text-xs text-slate-600 font-bold" style={{ fontFamily: 'Bangla, sans-serif' }}>
                        ছবি ডানে/বামে/উপরে সরান:
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={handleFrameMoveLeft}
                          title="Move Left"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleFrameMoveUp}
                          title="Move Up"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleFrameMoveDown}
                          title="Move Down"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleFrameMoveRight}
                          title="Move Right"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 transition"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleFrameAdjustReset}
                          title="Reset Position"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-red-600 transition ml-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                )}
              </div>

              <div 
                className="pt-2.5 border-t border-slate-100 flex items-center gap-1.5 sm:gap-2 text-slate-600 font-medium text-xs sm:text-sm"
                style={{ fontFamily: 'Bangla, sans-serif' }}
              >
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
                আপনার সকল আপলোডকৃত ফাইল ও তথ্য গোপনীয় থাকবে।
              </div>

            </div>

            {/* Right Live Preview Panel (7 Cols) */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 lg:sticky lg:top-20">
              
              <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200/80 shadow-lg space-y-4 sm:space-y-6">
                
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5 sm:gap-2">
                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    লাইভ পিকচার ফটো ফ্রেম প্রিভিউ
                  </span>
                  <span className="px-2.5 py-0.5 sm:py-1 rounded-full bg-slate-100 text-slate-700 font-mono text-[10px] sm:text-xs font-bold">
                    1:1 Full HD
                  </span>
                </div>

                {/* PICTURE FRAME CANVAS TARGET */}
                <div className="w-full flex justify-center bg-slate-100/70 p-2 sm:p-6 rounded-xl sm:rounded-2xl border border-slate-200/60">
                  <div 
                    ref={pictureFrameRef}
                    className="w-full max-w-[460px] aspect-square relative overflow-hidden bg-white shadow-2xl rounded-lg sm:rounded-xl select-none font-sans"
                    style={{ boxSizing: 'border-box' }}
                  >
                    
                    {/* User Uploaded Photo in Background */}
                    {frameImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img 
                        src={frameImage} 
                        alt="User Frame Image" 
                        className="w-full h-full object-cover absolute inset-0 z-0 transition-transform duration-100"
                        style={{ 
                          objectFit: 'cover', 
                          objectPosition: 'top center',
                          width: '100%', 
                          height: '100%',
                          transform: `scale(${frameZoom}) translate(${frameX}px, ${frameY}px)`,
                          transformOrigin: 'center'
                        }}
                      />
                    ) : (
                      <div className="absolute inset-0 z-0 bg-slate-100 flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                        <ImageIcon size={56} className="text-slate-300 mb-2 opacity-70" />
                        <span className="text-xs sm:text-sm font-bold text-slate-500" style={{ fontFamily: 'Bangla, sans-serif' }}>
                          আপনার মূল ছবিটি আপলোড করুন
                        </span>
                      </div>
                    )}

                    {/* Official Picture Frame Transparent Overlay PNG (1:1 Social Media Standard Edge-to-Edge) */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src="/picture-frame-overlay.png" 
                      alt="NEWSphere Picture Frame Transparent Overlay" 
                      className="w-full h-full object-cover absolute inset-0 z-10 pointer-events-none"
                    />

                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5 sm:space-y-3">
                  <button
                    onClick={downloadPictureFrame}
                    disabled={isDownloadingFrame}
                    className="w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-[#e51a24] hover:bg-red-700 text-white font-extrabold text-sm sm:text-base shadow-md shadow-red-600/20 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] disabled:opacity-50"
                    style={{ fontFamily: 'Bangla, sans-serif' }}
                  >
                    {isDownloadingFrame ? (
                      <>
                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ইমেজ প্রসেসিং হচ্ছে...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        ডাউনলোড করুন
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                    <button
                      onClick={handleShareWhatsApp}
                      className="py-2.5 sm:py-3 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs whitespace-nowrap"
                      style={{ fontFamily: 'Bangla, sans-serif' }}
                    >
                      <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> হোয়াটসঅ্যাপ
                    </button>

                    <button
                      onClick={handleShareFacebook}
                      className="py-2.5 sm:py-3 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs whitespace-nowrap"
                      style={{ fontFamily: 'Bangla, sans-serif' }}
                    >
                      <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> ফেসবুক
                    </button>

                    <button
                      onClick={handleCopyLink}
                      className="py-2.5 sm:py-3 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 border border-slate-200 transition whitespace-nowrap"
                      style={{ fontFamily: 'Bangla, sans-serif' }}
                    >
                      {copied ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" />}
                      {copied ? 'কপি হয়েছে' : 'লিংক কপি'}
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
