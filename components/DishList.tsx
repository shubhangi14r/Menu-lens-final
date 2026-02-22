import React, { useState } from 'react';
import { Dish, SafetyLevel, NutritionIndicatorLevel } from '../types';

interface Props {
  dishes: Dish[];
  detectedLanguage: string;
}

const DishList: React.FC<Props> = ({ dishes }) => {
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);

  const getSafetyStyles = (level: SafetyLevel) => {
    switch (level) {
      case 'safe':
        return 'bg-green-100 border-green-400 text-green-700';
      case 'caution':
        return 'bg-yellow-100 border-yellow-400 text-yellow-700';
      case 'unsafe':
        return 'bg-red-100 border-red-400 text-red-700';
    }
  };

  const getNutritionBarClass = (level: NutritionIndicatorLevel | undefined) => {
    if (!level) return 'bg-gray-200';
    if (level === 'low') return 'bg-emerald-400';
    if (level === 'moderate') return 'bg-amber-400';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-4">
      {dishes.map((dish, i) => (
        <div
          key={i}
          onClick={() => setSelectedDish(dish)}
          className="group p-6 bg-white border-4 border-black rounded-[2.5rem] cursor-pointer hover:-translate-y-1 transition-all shadow-[8px_8px_0_#000] active:shadow-none active:translate-x-1 active:translate-y-1"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-2xl font-black leading-tight text-black">{dish.englishName}</h3>
              {dish.englishName !== dish.originalName && (
                <p className="text-sm font-bold text-black/30 italic">"{dish.originalName}"</p>
              )}
            </div>
            <span
              className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border-2 ${getSafetyStyles(
                dish.safetyLevel
              )}`}
            >
              {dish.safetyLevel}
            </span>
          </div>
          <p className="text-sm font-medium text-black/60 mb-3">{dish.healthRecommendation}</p>

          {dish.nutrition && (
            <div className="space-y-1.5 text-[10px] font-bold text-black/50">
              <div className="flex items-center gap-2">
                <span className="w-12">Sugar</span>
                <div className="flex-1 h-1.5 rounded-full bg-black/5 overflow-hidden">
                  <div
                    className={`h-full ${getNutritionBarClass(dish.nutrition?.sugar)}`}
                    style={{ width: '80%' }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-12">Sodium</span>
                <div className="flex-1 h-1.5 rounded-full bg-black/5 overflow-hidden">
                  <div
                    className={`h-full ${getNutritionBarClass(dish.nutrition?.sodium)}`}
                    style={{ width: '80%' }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-12">Sat. fat</span>
                <div className="flex-1 h-1.5 rounded-full bg-black/5 overflow-hidden">
                  <div
                    className={`h-full ${getNutritionBarClass(dish.nutrition?.saturatedFat)}`}
                    style={{ width: '80%' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {selectedDish && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
          <div className="bg-white border-8 border-black w-full max-w-2xl rounded-[3rem] overflow-hidden max-h-[90vh] flex flex-col shadow-[20px_20px_0_#db3e8e]">
            <div className="p-8 overflow-y-auto">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-4xl font-black mb-1 text-crave-pink">{selectedDish.englishName}</h2>
                  <p className="text-black/40 font-bold uppercase tracking-widest text-xs">
                    Origin: {selectedDish.originalName}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedDish(null)}
                  className="bg-black text-white p-2 rounded-full hover:scale-110 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                <div className="bg-crave-green/20 p-6 rounded-[2rem] border-4 border-crave-green">
                  <h4 className="text-sm font-black text-black uppercase mb-3">Health & Safety Insight</h4>
                  <p className="text-lg font-bold italic leading-snug">{selectedDish.riskExplanation}</p>
                  {selectedDish.healthConcerns && selectedDish.healthConcerns.length > 0 && (
                    <ul className="mt-4 space-y-1 text-[11px] font-bold text-black/70">
                      {selectedDish.healthConcerns.map((c, idx) => (
                        <li key={idx}>• {c}</li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-4 text-sm font-bold bg-white/50 p-3 rounded-xl border-2 border-crave-green/30 text-green-800">
                    ✨ {selectedDish.healthRecommendation}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-6 bg-crave-light-pink/30 rounded-[2rem] border-4 border-crave-light-pink">
                    <h4 className="text-xs font-black text-crave-pink uppercase mb-3">Ingredients</h4>
                    <ul className="space-y-1">
                      {selectedDish.ingredients.map((ing, idx) => (
                        <li key={idx} className="text-sm font-bold text-black/70">
                          • {ing}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-6 bg-black text-white rounded-[2rem]">
                    <h4 className="text-xs font-black text-white/50 uppercase mb-3">Modification Order</h4>
                    <p className="text-xs text-white/40 mb-2 uppercase">English</p>
                    <p className="text-sm font-bold mb-4">{selectedDish.modificationEn}</p>
                    <p className="text-xs text-white/40 mb-2 uppercase">Native Language</p>
                    <p className="text-xl font-bold leading-tight text-crave-green italic">
                      "{selectedDish.modificationNative}"
                    </p>
                    {selectedDish.modificationSuggestions && selectedDish.modificationSuggestions.length > 0 && (
                      <div className="mt-4 space-y-1">
                        <p className="text-[10px] font-black text-white/60 uppercase">
                          Smart suggestions
                        </p>
                        <ul className="space-y-1 text-[11px] text-white/80">
                          {selectedDish.modificationSuggestions.map((s, idx) => (
                            <li key={idx}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {selectedDish.safeAlternatives && selectedDish.safeAlternatives.length > 0 && (
                  <div className="p-6 bg-white border-4 border-black rounded-[2rem]">
                    <h4 className="text-xs font-black text-black uppercase mb-3">
                      Safe alternatives to ask for
                    </h4>
                    <ul className="space-y-1 text-sm font-bold text-black/70">
                      {selectedDish.safeAlternatives.map((alt, idx) => (
                        <li key={idx}>• {alt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            <div className="p-8 bg-gray-50 border-t-4 border-black">
              <button
                onClick={() => setSelectedDish(null)}
                className="w-full py-5 bg-black text-white rounded-[2rem] font-black text-xl shadow-[0_8px_0_#333]"
              >
                GOT IT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DishList;

