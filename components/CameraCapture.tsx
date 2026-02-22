import React, { useRef } from 'react';

interface Props {
  onCapture: (base64: string) => void;
}

const CameraCapture: React.FC<Props> = ({ onCapture }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (readerEvent) => {
        const base64 = readerEvent.target?.result?.toString().split(',')[1];
        if (base64) onCapture(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full max-w-md">
      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-full flex items-center justify-center gap-4 py-6 bg-crave-pink text-white rounded-[2rem] font-black text-2xl uppercase tracking-tighter hover:scale-[1.03] active:scale-95 transition-all shadow-[0_12px_0_#b02a6d]"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Scan Menu Now
      </button>
      <p className="mt-6 text-crave-pink/50 text-[10px] font-black uppercase tracking-[0.3em] text-center">
        Real-time Vision Intelligence
      </p>
    </div>
  );
};

export default CameraCapture;

