import React, { useState } from 'react';
import { getSOSAdvice } from '../services/geminiService';

interface Props {
  embedded?: boolean;
}

const SOSButton: React.FC<Props> = ({ embedded }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [hospitals, setHospitals] = useState<any[]>([]);

  const handleSOS = async () => {
    setIsOpen(true);
    setLoading(true);
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) => {
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 });
      }).catch(() => null);

      const location = pos ? { lat: pos.coords.latitude, lng: pos.coords.longitude } : undefined;
      const result = await getSOSAdvice(location);
      setAdvice(result.text);
      setHospitals(result.hospitals);
    } catch (err) {
      setAdvice("Error fetching advice. Please call emergency services immediately.");
    } finally {
      setLoading(false);
    }
  };

  if (!embedded) return null;

  return (
    <div className="w-full">
      <div
        onClick={handleSOS}
        className="group relative h-full min-h-[300px] bg-crave-pink p-8 rounded-[3rem] cursor-pointer hover:scale-[1.02] transition-all flex flex-col justify-between overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 text-white/20">
          <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
        <div className="relative z-10">
          <h2 className="text-white text-5xl font-black leading-tight mb-4">
            SOS & <br />
            Medical
          </h2>
          <p className="text-crave-light-pink font-bold max-w-xs">
            Immediate help for food reactions and local hospital finder.
          </p>
        </div>
        <div className="relative z-10">
          <button className="bg-white text-crave-pink px-8 py-4 rounded-3xl font-black text-xl shadow-[0_8px_0_#b02a6d]">
            GET HELP NOW
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-8 border-crave-pink w-full max-w-xl rounded-[3rem] p-8 shadow-[0_0_100px_rgba(219,62,142,0.4)]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-4xl font-black text-crave-pink">EMERGENCY</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="bg-black text-white p-2 rounded-full"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center py-12">
                <div className="w-16 h-16 border-8 border-crave-pink border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="font-black text-crave-pink uppercase animate-pulse">Scanning Nearby Help...</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-crave-pink text-white p-6 rounded-[2rem] shadow-[0_8px_0_#9a2c64]">
                  <h3 className="text-xs uppercase font-black mb-3">Immediate Advice</h3>
                  <div className="font-bold text-lg italic leading-snug">
                    {advice}
                  </div>
                </div>

                {hospitals.length > 0 && (
                  <div>
                    <h3 className="text-xs uppercase font-black text-black/40 mb-4 ml-2">Nearest Hospitals</h3>
                    <div className="space-y-3">
                      {hospitals.map((h, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center p-5 bg-gray-50 border-4 border-black rounded-[2rem]"
                        >
                          <div className="flex-1 mr-4">
                            <p className="font-black text-black leading-tight">
                              {h.maps?.title || h.web?.title || "Medical Center"}
                            </p>
                          </div>
                          <a
                            href={h.maps?.uri || h.web?.uri}
                            target="_blank"
                            rel="noreferrer"
                            className="px-6 py-2 bg-crave-pink text-white rounded-xl text-xs font-black shadow-[0_4px_0_#9a2c64]"
                          >
                            GO
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 flex flex-col gap-3">
                  <button
                    onClick={() => {
                      window.location.href = 'tel:911';
                    }}
                    className="w-full py-6 bg-red-600 text-white rounded-[2rem] text-2xl font-black flex items-center justify-center gap-3 shadow-[0_10px_0_#991b1b]"
                  >
                    CALL 911
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SOSButton;

