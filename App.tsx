import React, { useState, useEffect } from 'react';
import {
  UserProfile,
  Dish,
  AnalysisResult,
  DietaryPreferences,
  AnalysisResponse,
  MenuItemResult,
  SafetyStatus,
  SafetyLevel,
} from './types';
import ProfileForm from './components/ProfileForm';
import CameraCapture from './components/CameraCapture';
import DishList from './components/DishList';
import SOSButton from './components/SOSButton';
import { analyzeMenu, askDietaryAssistant } from './services/geminiService';

const mapStatusToSafetyLevel = (status: SafetyStatus): SafetyLevel => {
  switch (status) {
    case SafetyStatus.SAFE:
      return 'safe';
    case SafetyStatus.CAUTION:
      return 'caution';
    case SafetyStatus.UNSAFE:
    default:
      return 'unsafe';
  }
};

const mapItemToDish = (item: MenuItemResult): Dish => {
  const englishName = item.translatedName || item.name;
  const description = item.translatedDescription || item.description;

  return {
    originalName: item.name,
    englishName,
    safetyLevel: mapStatusToSafetyLevel(item.status),
    ingredients: description
      ? description
          .split(/[.,;]/)
          .map(part => part.trim())
          .filter(Boolean)
      : [],
    riskExplanation: item.reason,
    modificationEn: `Please adjust this dish to be safe based on: ${item.reason}`,
    modificationNative: item.translatedDescription || description || englishName,
    healthRecommendation: item.healthTip || 'Enjoy in moderation based on your current health profile.',
    price: undefined,
  };
};

const profileToPreferences = (profile: UserProfile): DietaryPreferences => ({
  allergies: profile.allergies,
  religiousRestrictions: profile.religiousRestrictions,
  dietType: 'Standard',
  customNotes: '',
  preferredLanguage: 'English',
  healthStatus: profile.currentHealthStatus || 'Healthy',
  healthConditions: profile.healthConditions || [],
});

const App: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [scanHistory, setScanHistory] = useState<
    { id: string; timestamp: number; safeCount: number; cautionCount: number; unsafeCount: number }[]
  >([]);
  const [travelCountry, setTravelCountry] = useState<string | undefined>(undefined);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<
    { id: number; from: 'user' | 'assistant'; text: string }[]
  >([
    {
      id: 1,
      from: 'assistant',
      text:
        'I am Menu‑Lens, your dietary safety assistant. Ask me about dishes, ingredients, risks or safer alternatives.',
    },
  ]);

  useEffect(() => {
    const saved = localStorage.getItem('menuLensProfile');
    if (saved) {
      try {
        const parsed: UserProfile = JSON.parse(saved);
        setProfile(parsed);
      } catch {
        setShowProfile(true);
      }
    } else {
      setShowProfile(true);
    }

    const storedTheme = localStorage.getItem('ml_theme');
    if (storedTheme === 'light' || storedTheme === 'dark') {
      setTheme(storedTheme);
    }

    const storedHistory = localStorage.getItem('menuLens_history');
    if (storedHistory) {
      try {
        setScanHistory(JSON.parse(storedHistory));
      } catch {
        setScanHistory([]);
      }
    }

    const storedCountry = localStorage.getItem('menuLens_travel_country');
    if (storedCountry) {
      setTravelCountry(storedCountry);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ml_theme', theme);
  }, [theme]);

  const handleSaveProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem('menuLensProfile', JSON.stringify(newProfile));
    setShowProfile(false);
  };

  const handleCapture = async (base64: string) => {
    if (!profile) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const prefs = profileToPreferences(profile);
      const result: AnalysisResponse = await analyzeMenu(base64, prefs);

      const mapped: AnalysisResult = {
        detectedLanguage: result.menuLanguageDetected,
        dishes: result.items.map(mapItemToDish),
      };

      setAnalysisResult(mapped);

      const safeCount = mapped.dishes.filter(d => d.safetyLevel === 'safe').length;
      const cautionCount = mapped.dishes.filter(d => d.safetyLevel === 'caution').length;
      const unsafeCount = mapped.dishes.filter(d => d.safetyLevel === 'unsafe').length;
      const historyEntry = {
        id: String(Date.now()),
        timestamp: Date.now(),
        safeCount,
        cautionCount,
        unsafeCount,
      };
      setScanHistory(prev => {
        const next = [historyEntry, ...prev].slice(0, 5);
        localStorage.setItem('menuLens_history', JSON.stringify(next));
        return next;
      });

      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error('Analysis failed', error);
      alert('Analysis failed. Try a clearer image.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAskAssistant = async () => {
    const question = chatInput.trim();
    if (!question || !profile) return;

    setChatMessages(prev => [
      ...prev,
      { id: prev.length + 1, from: 'user', text: question },
    ]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const prefs = profileToPreferences(profile);
      const answer = await askDietaryAssistant(question, prefs);
      setChatMessages(prev => [
        ...prev,
        {
          id: prev.length + 1,
          from: 'assistant',
          text: answer || 'I could not generate a detailed answer. Please ask again in a moment.',
        },
      ]);
    } catch {
      setChatMessages(prev => [
        ...prev,
        {
          id: prev.length + 1,
          from: 'assistant',
          text:
            'I ran into a problem while answering. For anything urgent or severe, follow medical advice and local emergency guidance.',
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const filteredDishes: Dish[] =
    analysisResult && analysisResult.dishes
      ? analysisResult.dishes.filter(dish => {
          if (!searchQuery.trim()) return true;
          const q = searchQuery.toLowerCase();
          const haystack = [
            dish.englishName,
            dish.originalName,
            dish.cuisine,
            ...(dish.tags || []),
            ...dish.ingredients,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        })
      : [];

  const isDark = theme === 'dark';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-black text-white' : 'bg-white text-black'
      }`}
    >
      {/* Top Section - Green (Similar to Crave Bites layout) */}
      <section className="bg-crave-green min-h-[50vh] flex flex-col relative p-6 md:p-12">
        <nav className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 bg-crave-pink rounded-full flex items-center justify-center text-white font-black text-2xl">
              M
            </div>
            <span className="text-crave-pink font-black text-2xl uppercase tracking-tighter">Menu Lens</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setTheme(prev => (prev === 'light' ? 'dark' : 'light'))}
              className="px-4 py-2 rounded-full border-2 border-black/10 bg-white/70 text-[11px] font-black uppercase tracking-[0.18em] hover:border-black/40 hover:bg-white transition"
            >
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button
              onClick={() => setShowProfile(true)}
              className="px-6 py-2 border-4 border-crave-pink text-crave-pink rounded-full font-black text-sm uppercase hover:bg-crave-pink hover:text-white transition bg-white/80"
            >
              {profile?.name || 'Set Profile'}
            </button>
          </div>
        </nav>

        {/* Main search toolbar */}
        <div className="max-w-3xl w-full mb-10">
          <div className="relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <span className="text-crave-pink font-black text-lg">⌕</span>
            </div>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search dish, ingredient, or cuisine…"
              className="w-full pl-11 pr-4 py-4 rounded-full bg-white/90 border-4 border-crave-pink/40 text-sm md:text-base font-semibold text-black placeholder:text-black/30 shadow-[0_10px_0_rgba(0,0,0,0.12)] focus:outline-none focus:border-black focus:bg-white transition-all"
              autoFocus={typeof window !== 'undefined' && window.innerWidth >= 768}
            />
          </div>
          <p className="mt-2 text-[11px] font-semibold text-black/50">
            Filter your latest scan by dish name, ingredients, or cuisine. If no scan is active, this box will be
            ready for your next one.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-12 items-center flex-1">
          <div className="flex-1">
            <h1 className="text-crave-pink text-6xl md:text-8xl font-black leading-[0.9] mb-6">
              Your new <br /> comfort <br /> Obsession
            </h1>
            <p className="text-crave-pink/60 font-bold text-xl mb-8">
              Analyze any menu instantly. <br /> Safety first, flavors forever.
            </p>

            <div className="flex gap-4">
              <CameraCapture onCapture={handleCapture} />
            </div>
          </div>

          <div className="hidden md:block flex-1 h-[400px] bg-white rounded-[3rem] border-8 border-crave-pink shadow-[20px_20px_0_#db3e8e] overflow-hidden relative">
            <img src="https://picsum.photos/id/493/800/800" className="w-full h-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/10">
              <div className="bg-white/90 p-4 rounded-2xl border-2 border-crave-pink animate-bounce">
                <p className="text-crave-pink font-black uppercase text-xs">Ready to scan ✨</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Section - Pink (SOS / Health) */}
      <section className="bg-crave-pink min-h-[50vh] p-6 md:p-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
          <div className="flex-1 flex items-center justify-center">
            <div className="relative">
              <img
                src="https://picsum.photos/id/312/400/400"
                className="w-64 h-64 rounded-full border-8 border-white shadow-2xl rotate-3"
              />
              <div className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl -rotate-12 border-2 border-crave-pink">
                <span className="text-2xl">❤️</span>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-crave-light-pink rounded-[3rem] p-10 h-full border-8 border-white shadow-[20px_20px_0_rgba(0,0,0,0.1)]">
              <h2 className="text-crave-pink text-5xl font-black leading-none mb-6">
                The craving you&apos;ve been chasing
              </h2>
              <p className="text-crave-pink/70 font-bold mb-8 text-lg">
                We use elite AI vision to perfection. Every bite is balanced with your unique health needs in mind.
              </p>
              <SOSButton embedded />
            </div>
          </div>
        </div>
      </section>

      {/* Analysis Results Overlay / Section */}
      {(isAnalyzing || analysisResult) && (
        <section id="results-section" className="py-20 px-6 max-w-4xl mx-auto">
          {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-24 h-24 border-8 border-crave-green border-t-crave-pink rounded-full animate-spin mb-8"></div>
              <h2 className="text-4xl font-black text-center text-black uppercase animate-pulse">
                Deconstructing <br /> the flavors...
              </h2>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-5xl font-black text-black">Analysis</h2>
                  <p className="font-bold text-black/40">
                    Filtered for: {profile?.allergies.length ? profile.allergies.join(', ') : 'No allergies set'}
                  </p>
                </div>
                <button
                  onClick={() => setAnalysisResult(null)}
                  className="bg-black text-white px-8 py-3 rounded-full font-black text-sm uppercase shadow-[4px_4px_0_#db3e8e]"
                >
                  Clear Results
                </button>
              </div>
              {analysisResult && (
                <DishList dishes={filteredDishes} detectedLanguage={analysisResult.detectedLanguage} />
              )}
            </div>
          )}
        </section>
      )}

      {/* Scan history */}
      {scanHistory.length > 0 && (
        <section className="max-w-4xl mx-auto px-6 pb-10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-black tracking-[0.22em] uppercase text-black/50">
              Recent scans
            </h3>
            <span className="text-[11px] text-black/40">Last {scanHistory.length} sessions</span>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {scanHistory.map(entry => {
              const total = entry.safeCount + entry.cautionCount + entry.unsafeCount || 1;
              const safePct = Math.round((entry.safeCount / total) * 100);
              const date = new Date(entry.timestamp);
              return (
                <div
                  key={entry.id}
                  className="rounded-3xl border-2 border-black/10 bg-white/80 px-4 py-3 text-[11px] shadow-[0_4px_0_rgba(0,0,0,0.12)]"
                >
                  <p className="font-black text-black mb-1">
                    {date.toLocaleDateString()} · {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-black/50 mb-1">
                    Safe {entry.safeCount} · Caution {entry.cautionCount} · Hidden {entry.unsafeCount}
                  </p>
                  <div className="h-1.5 w-full rounded-full bg-black/5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-400 via-yellow-300 to-red-400"
                      style={{ width: `${Math.max(8, safePct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-xl p-4">
          <div className="bg-white border-8 border-black p-10 rounded-[3rem] max-w-xl w-full shadow-[20px_20px_0_#c8f265]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-4xl font-black text-black uppercase">My Profile</h2>
              {!profile && (
                <span className="bg-crave-pink text-white px-3 py-1 rounded-full text-[10px] font-black animate-bounce">
                  REQUIRED
                </span>
              )}
            </div>
            <ProfileForm
              initialProfile={profile}
              onSave={handleSaveProfile}
              onClose={() => setShowProfile(false)}
            />
          </div>
        </div>
      )}

      <footer className="bg-black py-20 px-12 text-center">
        <p className="text-white font-black text-sm tracking-widest uppercase mb-4">
          © {new Date().getFullYear()} MENU LENS — AI VISION FOR HUMAN HEALTH
        </p>
        <p className="text-white/20 text-xs font-bold">BUILT FOR GLOBAL SAFETY • SENSITIVE TO EVERY CULTURE</p>
      </footer>

      {/* Emergency mode overlay – calm, text‑first */}
      {isEmergencyOpen && (
        <div className="fixed inset-0 z-[450] flex items-center justify-center bg-black/70 backdrop-blur-xl p-4">
          <div className="bg-white text-black max-w-lg w-full rounded-[2.5rem] border-8 border-black shadow-[0_24px_80px_rgba(0,0,0,0.6)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b-4 border-black">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.25em] text-black/40">
                  Emergency mode
                </p>
                <h3 className="text-2xl font-black">If you feel unwell right now</h3>
              </div>
              <button
                onClick={() => setIsEmergencyOpen(false)}
                className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center"
              >
                ×
              </button>
            </div>
            <div className="px-6 py-5 space-y-4 text-sm">
              <p className="font-bold text-black/70">
                Menu‑Lens is not a substitute for emergency care. If you have trouble breathing, swelling of the
                tongue or throat, chest pain, or feel faint:
              </p>
              <ul className="list-disc pl-5 space-y-1 font-semibold text-black">
                <li>Call your local emergency number immediately.</li>
                <li>Use your prescribed epinephrine auto‑injector if you have one and suspect anaphylaxis.</li>
                <li>Do not try to drive yourself if you feel faint or unstable.</li>
              </ul>
              <p className="text-[11px] text-black/50">
                For mild symptoms (itching, mild rash, mild stomach upset), stop eating the suspected food, monitor
                symptoms closely and follow your doctor’s plan. When in doubt, choose the safer option and seek
                medical advice.
              </p>
            </div>
            <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  window.location.href = 'tel:911';
                }}
                className="flex-1 py-3 rounded-2xl bg-black text-white font-black text-sm uppercase tracking-[0.22em]"
              >
                Call emergency services
              </button>
              <button
                onClick={() => setIsEmergencyOpen(false)}
                className="flex-1 py-3 rounded-2xl border-2 border-black text-sm font-black uppercase tracking-[0.22em]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI assistant */}
      <div className="fixed bottom-4 right-4 z-[460] flex flex-col items-end gap-3">
        {isChatOpen && (
          <div className="w-80 max-w-[90vw] rounded-3xl border-2 border-black bg-white text-black shadow-[0_18px_60px_rgba(0,0,0,0.55)] overflow-hidden animate-in slide-in-from-bottom">
            <div className="px-4 py-3 border-b-2 border-black flex items-center justify-between bg-crave-green">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.22em] text-black/70">
                  AI safety assistant
                </p>
                <p className="text-[11px] text-black/70">
                  Uses your profile to answer food questions.
                </p>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="w-7 h-7 rounded-full border border-black flex items-center justify-center text-xs font-black"
              >
                ×
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto px-3 py-3 space-y-2">
              {chatMessages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-3 py-2 text-[11px] leading-relaxed ${
                      msg.from === 'user'
                        ? 'bg-crave-pink text-white rounded-br-sm'
                        : 'bg-black text-white rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <p className="text-[11px] text-black/40">Thinking with your profile…</p>
              )}
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                handleAskAssistant();
              }}
              className="border-t-2 border-black px-3 py-2.5 flex items-center gap-2 bg-white"
            >
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask about a dish, ingredient or risk…"
                className="flex-1 rounded-2xl border-2 border-black/20 px-3 py-1.5 text-[11px] outline-none focus:border-black"
              />
              <button
                type="submit"
                className="rounded-2xl bg-black text-white text-[11px] font-black px-3 py-1.5 disabled:opacity-40"
                disabled={isChatLoading || !profile}
              >
                Send
              </button>
            </form>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => setIsEmergencyOpen(true)}
            className="px-4 py-2 rounded-full border-2 border-black/20 bg-white/80 text-[11px] font-black uppercase tracking-[0.18em] hover:border-black hover:bg-white transition"
          >
            Emergency mode
          </button>
          <button
            onClick={() => setIsChatOpen(prev => !prev)}
            className="flex items-center gap-2 rounded-full bg-black text-white px-4 py-2 shadow-[0_10px_0_rgba(0,0,0,0.6)] hover:scale-105 active:scale-95 transition-transform"
          >
            <span className="w-7 h-7 rounded-full bg-crave-green flex items-center justify-center text-black font-black text-sm">
              AI
            </span>
            <div className="hidden sm:flex flex-col items-start">
              <span className="text-[11px] font-black">Ask Menu‑Lens</span>
              <span className="text-[10px] text-white/60">Profile‑aware dietary advice</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;

