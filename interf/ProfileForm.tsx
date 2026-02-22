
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

const ProfileForm: React.FC<Props> = ({ initialProfile, onSave, onClose }) => {
  const [name, setName] = useState(initialProfile?.name || "");
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(initialProfile?.allergies || []);
  const [selectedReligious, setSelectedReligious] = useState<string[]>(initialProfile?.religiousRestrictions || []);
  const [healthStatus, setHealthStatus] = useState(initialProfile?.currentHealthStatus || "Normal");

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
      currentHealthStatus: healthStatus
    });
  };

  return (
    <div className="space-y-6 text-left">
      <div>
        <label className="block text-sm font-bold text-crave-pink uppercase tracking-widest mb-2">My Name</label>
        <input 
          type="text" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-white border-4 border-crave-pink rounded-2xl px-4 py-3 focus:outline-none transition font-bold text-lg"
          placeholder="Enter name"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-black text-black/50 uppercase mb-3">Allergies</label>
          <div className="flex flex-wrap gap-2">
            {ALLERGIES_LIST.map(a => (
              <button 
                key={a}
                onClick={() => toggle(selectedAllergies, setSelectedAllergies, a)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 transition ${selectedAllergies.includes(a) ? 'bg-crave-pink text-white border-crave-pink' : 'border-black/10 text-black/40 hover:border-crave-pink/30'}`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-black text-black/50 uppercase mb-3">Religious / Dietary</label>
          <div className="flex flex-wrap gap-2">
            {RELIGIOUS_LIST.map(r => (
              <button 
                key={r}
                onClick={() => toggle(selectedReligious, setSelectedReligious, r)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 transition ${selectedReligious.includes(r) ? 'bg-crave-pink text-white border-crave-pink' : 'border-black/10 text-black/40 hover:border-crave-pink/30'}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 bg-crave-light-pink rounded-3xl border-2 border-crave-pink/20">
        <label className="block text-xs font-black text-crave-pink uppercase mb-3 text-center">Current Health Status</label>
        <div className="flex flex-wrap justify-center gap-2">
          {HEALTH_STATUS_LIST.map(s => (
            <button 
              key={s}
              onClick={() => setHealthStatus(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition ${healthStatus === s ? 'bg-white text-crave-pink border-crave-pink' : 'bg-transparent border-transparent text-black/40 hover:text-black'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button 
          onClick={handleSave}
          className="w-full py-5 bg-crave-pink text-white rounded-3xl hover:scale-105 active:scale-95 transition-all font-black text-xl shadow-[0_10px_0_#b02a6d]"
        >
          SAVE PROFILE
        </button>
      </div>
    </div>
  );
};

export default ProfileForm;
