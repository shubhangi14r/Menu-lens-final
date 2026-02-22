
import React, { useState, useEffect } from 'react';
import { UserProfile, Dish, AnalysisResult } from './types';
import ProfileForm from './components/ProfileForm';
import CameraCapture from './components/CameraCapture';
import DishList from './components/DishList';
import SOSButton from './components/SOSButton';
import { analyzeMenu } from './services/geminiService';

const App: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('menuLensProfile');
    if (saved) {
      setProfile(JSON.parse(saved));
    } else {
      setShowProfile(true);
    }
  }, []);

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
      const result = await analyzeMenu(base64, profile);
      setAnalysisResult(result);
      // Scroll to result
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Analysis failed. Try a clearer image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Top Section - Green (Similar to Crave Bites layout) */}
      <section className="bg-crave-green min-h-[50vh] flex flex-col relative p-6 md:p-12">
        <nav className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-2">
             <div className="w-12 h-12 bg-crave-pink rounded-full flex items-center justify-center text-white font-black text-2xl">M</div>
             <span className="text-crave-pink font-black text-2xl uppercase tracking-tighter">Menu Lens</span>
          </div>
          <button 
            onClick={() => setShowProfile(true)}
            className="px-6 py-2 border-4 border-crave-pink text-crave-pink rounded-full font-black text-sm uppercase hover:bg-crave-pink hover:text-white transition"
          >
            {profile?.name || 'Set Profile'}
          </button>
        </nav>

        <div className="flex flex-col md:flex-row gap-12 items-center flex-1">
          <div className="flex-1">
            <h1 className="text-crave-pink text-6xl md:text-8xl font-black leading-[0.9] mb-6">
              Your new <br/> comfort <br/> Obsession
            </h1>
            <p className="text-crave-pink/60 font-bold text-xl mb-8">Analyze any menu instantly. <br/> Safety first, flavors forever.</p>
            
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
                  <img src="https://picsum.photos/id/312/400/400" className="w-64 h-64 rounded-full border-8 border-white shadow-2xl rotate-3" />
                  <div className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl -rotate-12 border-2 border-crave-pink">
                    <span className="text-2xl">❤️</span>
                  </div>
                </div>
            </div>
            
            <div className="flex-1">
              <div className="bg-crave-light-pink rounded-[3rem] p-10 h-full border-8 border-white shadow-[20px_20px_0_rgba(0,0,0,0.1)]">
                <h2 className="text-crave-pink text-5xl font-black leading-none mb-6">The craving you've been chasing</h2>
                <p className="text-crave-pink/70 font-bold mb-8 text-lg">We use elite AI vision to perfection. Every bite is balanced with your unique health needs in mind.</p>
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
               <h2 className="text-4xl font-black text-center text-black uppercase animate-pulse">Deconstructing <br/> the flavors...</h2>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-5xl font-black text-black">Analysis</h2>
                  <p className="font-bold text-black/40">Filtered for: {profile?.allergies.join(', ')}</p>
                </div>
                <button 
                  onClick={() => setAnalysisResult(null)}
                  className="bg-black text-white px-8 py-3 rounded-full font-black text-sm uppercase shadow-[4px_4px_0_#db3e8e]"
                >
                  Clear Results
                </button>
              </div>
              <DishList dishes={analysisResult!.dishes} detectedLanguage={analysisResult!.detectedLanguage} />
            </div>
          )}
        </section>
      )}

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-xl p-4">
          <div className="bg-white border-8 border-black p-10 rounded-[3rem] max-w-xl w-full shadow-[20px_20px_0_#c8f265]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-4xl font-black text-black uppercase">My Profile</h2>
              {!profile && <span className="bg-crave-pink text-white px-3 py-1 rounded-full text-[10px] font-black animate-bounce">REQUIRED</span>}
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
        <p className="text-white font-black text-sm tracking-widest uppercase mb-4">© 2024 MENU LENS — AI VISION FOR HUMAN HEALTH</p>
        <p className="text-white/20 text-xs font-bold">BUILT FOR GLOBAL SAFETY • SENSITIVE TO EVERY CULTURE</p>
      </footer>
    </div>
  );
};

export default App;
