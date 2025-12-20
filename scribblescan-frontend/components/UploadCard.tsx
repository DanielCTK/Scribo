
import React, { useRef } from 'react';

interface UploadCardProps {
  onFileSelect: (file: File) => void;
  preview: string | null;
  isProcessing: boolean;
  onProcess: () => void;
}

const UploadCard: React.FC<UploadCardProps> = ({ onFileSelect, preview, isProcessing, onProcess }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Capture Source</h3>
      
      <div 
        onClick={() => inputRef.current?.click()}
        className={`relative aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all mb-4
          ${preview ? 'border-accent bg-green-50' : 'border-gray-200 bg-gray-50 hover:bg-gray-100'}`}
      >
        {preview ? (
          <img src={preview} alt="Input" className="w-full h-full object-contain p-2" />
        ) : (
          <>
            <i className="fas fa-cloud-upload-alt text-4xl text-gray-300 mb-2"></i>
            <span className="text-sm font-medium text-gray-400">Click to upload image</span>
          </>
        )}
        <input 
          type="file" 
          ref={inputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={(e) => e.target.files && onFileSelect(e.target.files[0])} 
        />
      </div>

      <button 
        onClick={onProcess}
        disabled={!preview || isProcessing}
        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all
          ${!preview || isProcessing 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
            : 'bg-primary text-white hover:bg-blue-600 shadow-lg shadow-blue-200 active:scale-[0.98]'}`}
      >
        {isProcessing ? (
          <><i className="fas fa-spinner fa-spin"></i> Processing...</>
        ) : (
          <><i className="fas fa-bolt"></i> Run AI Prediction</>
        )}
      </button>
    </div>
  );
};

// Fix: Added missing default export
export default UploadCard;
