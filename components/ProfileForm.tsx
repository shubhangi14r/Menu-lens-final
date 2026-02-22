import React, { useState } from 'react';
import { UserProfile } from '../types';

interface Props {
  initialProfile: UserProfile | null;
  onSave: (p: UserProfile) => void;
  onClose: () => void;
}

const ALLERGIES_LIST = ["Peanuts", "Tree Nuts", "Shellfish", "Fish", "Dairy", "Egg", "Soy", "Wheat", "Gluten"];
const RELIGIOUS_LIST = ["Halal", "Kosher", "No Pork", "No Alcohol", "No Beef", "Vegan", "Vegetarian"];
const HEALTH_STATUS_LIST = ["Normal", "Upset Stomach", "Low Energy", "Headache", "Feeling Bloated", "Acid Reflux"];

const HEALTH_CONDITIONS = [
  "Diabetes",
  "High Blood Pressure",
  "Heart Disease",
  "High Cholesterol",
  "Kidney Disease",
  "Lactose Intolerance",
  "Celiac Disease",
  "Pregnancy Restrictions",
];

const HEALTH_CONDITION_INFO: Record<string, string> = {
  "Diabetes": "Focus on lower sugar, lower refined carbs and avoid sweet drinks / desserts.",
  "High Blood Pressure": "Limit salty dishes, pick grilled/steamed over heavily sauced or processed foods.",
  "Heart Disease": "Avoid deep‑fried and very fatty dishes; prefer lean proteins and vegetables.",
  "High Cholesterol": "Watch saturated fat (butter, ghee, creamy sauces, fatty meats).",
  "Kidney Disease": "Be cautious with very salty, very high‑protein or heavily processed foods.",
  "Lactose Intolerance": "Avoid or minimise milk, cream, cheese and yogurt unless clearly lactose‑free.",
  "Celiac Disease": "Strictly avoid gluten from wheat, barley, rye and cross‑contaminated sauces.",
  "Pregnancy Restrictions":
    "Avoid raw/undercooked meat, high‑mercury fish, unpasteurised dairy and foods with high infection risk.",
};

const ProfileForm: React.FC<Props> = ({ initialProfile, onSave }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState(initialProfile?.name || "");
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(initialProfile?.allergies || []);
  const [selectedReligious, setSelectedReligious] = useState<string[]>(initialProfile?.religiousRestrictions || []);
  const [healthStatus, setHealthStatus] = useState(initialProfile?.currentHealthStatus || "Normal");
  const [selectedConditions, setSelectedConditions] = useState<string[]>(initialProfile?.healthConditions || []);

  const toggle = (list: string[], setList: (s: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert("Please enter your name");
      return;
    }
    onSave({
      name,
      allergies: selectedAllergies,
      religiousRestrictions: selectedReligious,
      currentHealthStatus: healthStatus,
      healthConditions: selectedConditions,
    });
  };

  return (
    <div className="space-y-6 text-left">
      {/* Step indicator */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-black tracking-[0.25em] uppercase text-black/50">Step {step} of 4</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4].map(i => (
            <span
              key={i}
              className={`h-1.5 w-8 rounded-full transition-all ${
                step >= i ? 'bg-crave-pink' : 'bg-black/10'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1 – Basic identity */}
      {step === 1 && (
        <div className="space-y-6 animate-in slide-in-from-bottom">
          <div>
            <label className="block text-sm font-bold text-crave-pink uppercase tracking-widest mb-2">
              My Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border-4 border-crave-pink rounded-2xl px-4 py-3 focus:outline-none transition font-bold text-lg"
              placeholder="Enter name"
            />
          </div>
          <p className="text-[11px] font-bold text-black/40">
            Your name stays on this device only. It helps Menu‑Lens keep a personal health profile for every scan.
          </p>
        </div>
      )}

      {/* STEP 2 – Allergies */}
      {step === 2 && (
        <div className="space-y-4 animate-in slide-in-from-bottom">
          <label className="block text-xs font-black text-black/50 uppercase mb-1">
            Food Allergies
          </label>
          <p className="text-[11px] text-black/45 mb-2">
            Tap all that apply. We will treat anything you select here as a strict “avoid”.
          </p>
          <div className="flex flex-wrap gap-2">
            {ALLERGIES_LIST.map(a => (
              <button
                key={a}
                onClick={() => toggle(selectedAllergies, setSelectedAllergies, a)}
                className={`px-3 py-1.5 rounded-2xl text-xs font-bold border-2 transition flex items-center gap-1.5 ${
                  selectedAllergies.includes(a)
                    ? 'bg-crave-pink text-white border-crave-pink shadow-[0_4px_0_#b02a6d]'
                    : 'border-black/10 text-black/50 bg-white hover:border-crave-pink/40 hover:text-crave-pink'
                }`}
              >
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-crave-pink" />
                {a}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3 – Religious / lifestyle rules */}
      {step === 3 && (
        <div className="space-y-4 animate-in slide-in-from-bottom">
          <label className="block text-xs font-black text-black/50 uppercase mb-1">
            Religious & Lifestyle Rules
          </label>
          <p className="text-[11px] text-black/45 mb-2">
            We quietly hide dishes that conflict with your beliefs or long‑term lifestyle choices.
          </p>
          <div className="flex flex-wrap gap-2">
            {RELIGIOUS_LIST.map(r => (
              <button
                key={r}
                onClick={() => toggle(selectedReligious, setSelectedReligious, r)}
                className={`px-3 py-1.5 rounded-2xl text-xs font-bold border-2 transition ${
                  selectedReligious.includes(r)
                    ? 'bg-crave-pink text-white border-crave-pink shadow-[0_4px_0_#b02a6d]'
                    : 'border-black/10 text-black/50 bg-white hover:border-crave-pink/40 hover:text-crave-pink'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 4 – Medical context */}
      {step === 4 && (
        <div className="space-y-5 animate-in slide-in-from-bottom">
          <div className="p-4 bg-crave-light-pink rounded-3xl border-2 border-crave-pink/20">
            <label className="block text-xs font-black text-crave-pink uppercase mb-3 text-center">
              Current Health Status
            </label>
            <div className="flex flex-wrap justify-center gap-2">
              {HEALTH_STATUS_LIST.map(s => (
                <button
                  key={s}
                  onClick={() => setHealthStatus(s)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition ${
                    healthStatus === s
                      ? 'bg-white text-crave-pink border-crave-pink'
                      : 'bg-transparent border-transparent text-black/40 hover:text-black'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-black text-black/50 uppercase">
                Long‑term health conditions
              </label>
              <span className="text-[10px] font-bold text-black/30">
                Optional • Improves risk explanations
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {HEALTH_CONDITIONS.map(condition => (
                <button
                  key={condition}
                  onClick={() => toggle(selectedConditions, setSelectedConditions, condition)}
                  className={`relative text-left px-4 py-3 rounded-2xl border-2 text-xs font-bold transition group ${
                    selectedConditions.includes(condition)
                      ? 'bg-black text-white border-black shadow-[0_4px_0_#111]'
                      : 'bg-white text-black/70 border-black/10 hover:border-black/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span>{condition}</span>
                    <span
                      className="h-4 w-4 flex items-center justify-center rounded-full border border-current text-[9px]"
                      title={HEALTH_CONDITION_INFO[condition]}
                    >
                      i
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-black/45 group-hover:text-black/70 line-clamp-2">
                    {HEALTH_CONDITION_INFO[condition]}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex justify-between items-center pt-4 gap-3">
        <button
          type="button"
          onClick={() => setStep(prev => (prev > 1 ? (prev - 1) as 1 | 2 | 3 | 4 : prev))}
          className="px-4 py-2 rounded-2xl border-2 border-black/10 text-[11px] font-black uppercase tracking-[0.18em] text-black/50 hover:border-black/40 hover:text-black transition disabled:opacity-40 disabled:pointer-events-none"
          disabled={step === 1}
        >
          Back
        </button>
        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep(prev => (prev < 4 ? (prev + 1) as 1 | 2 | 3 | 4 : prev))}
            className="px-6 py-3 bg-crave-pink text-white rounded-3xl text-[11px] font-black uppercase tracking-[0.22em] shadow-[0_6px_0_#b02a6d] hover:scale-105 active:scale-95 transition-all"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSave}
            className="px-6 py-3 bg-crave-pink text-white rounded-3xl text-[11px] font-black uppercase tracking-[0.22em] shadow-[0_6px_0_#b02a6d] hover:scale-105 active:scale-95 transition-all"
          >
            Save profile
          </button>
        )}
      </div>
    </div>
  );
};

export default ProfileForm;

