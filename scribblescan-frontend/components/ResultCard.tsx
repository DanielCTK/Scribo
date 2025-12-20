import React, { useState, useEffect } from 'react';

interface ResultCardProps {
  text: string;
  confidence: number | null;
  error: string | null;
  onCorrection: (val: string) => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ text, confidence, error, onCorrection }) => {
  const [showCorrection, setShowCorrection] = useState(false);
  const [correction, setCorrection] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [copied, setCopied] = useState(false); // State cho nút copy

  // Reset state when a new result comes in
  useEffect(() => {
    setShowCorrection(false);
    setCorrection('');
    setIsSent(false);
    setCopied(false);
  }, [text, error]);

  const handleSubmitCorrection = () => {
    if (!correction.trim()) return;
    onCorrection(correction);
    setShowCorrection(false);
    setIsSent(true);
    // Visual confirmation
    setTimeout(() => setIsSent(false), 3000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000); // Reset icon sau 2s
  };

  // Hàm xác định màu sắc dựa trên độ tin cậy
  const getConfidenceColor = (conf: number) => {
    if (conf >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (conf >= 50) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-custom border border-gray-100 h-full flex flex-col transition-all">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">AI Recognition Output</h2>
        {confidence !== null && !error && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Confidence</span>
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border ${getConfidenceColor(confidence)}`}>
              <div className={`w-2 h-2 rounded-full animate-pulse ${confidence >= 80 ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
              <span className="font-bold">{confidence}%</span>
            </div>
          </div>
        )}
      </div>

      {error ? (
        <div className="flex-grow flex flex-col items-center justify-center bg-red-50 text-red-600 rounded-2xl border border-red-100 p-8 text-center animate-fade-in">
          <i className="fas fa-exclamation-triangle text-3xl mb-3"></i>
          <p className="font-semibold">{error}</p>
        </div>
      ) : (
        <div className="flex-grow flex flex-col gap-6">
          {/* Main Result Area */}
          <div className="relative group flex-grow min-h-[160px]">
            <div 
              className={`w-full h-full p-6 bg-gray-50 border-2 rounded-2xl text-2xl md:text-3xl font-bold flex items-center justify-center transition-all text-center break-words overflow-y-auto max-h-[300px]
                ${text ? 'border-transparent text-gray-800' : 'border-dashed border-gray-200 text-gray-300 italic'}`}
            >
              {text || "Awaiting Scan..."}
            </div>
            
            {text && (
              <button 
                onClick={handleCopy}
                className="absolute top-4 right-4 bg-white p-2 rounded-lg hover:bg-gray-100 shadow-sm border border-gray-200 transition-all text-gray-400 hover:text-primary z-10"
                title="Copy Result"
              >
                {copied ? (
                  <i className="fas fa-check text-green-500"></i>
                ) : (
                  <i className="fas fa-copy"></i>
                )}
              </button>
            )}
          </div>

          {/* Feedback Section */}
          {text && !isSent && (
            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 animate-fade-in">
              <p className="text-sm font-bold text-gray-500 mb-4 flex items-center gap-2">
                <i className="fas fa-microchip text-secondary"></i> Is this recognition accurate?
              </p>
              {!showCorrection ? (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => setIsSent(true)} 
                    className="flex-1 bg-white hover:bg-green-50 text-green-600 border border-green-200 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <i className="fas fa-check"></i> Correct
                  </button>
                  <button 
                    onClick={() => setShowCorrection(true)} 
                    className="flex-1 bg-white hover:bg-red-50 text-red-500 border border-red-200 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <i className="fas fa-times"></i> Incorrect
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Type what was actually written..." 
                      className="w-full p-4 pr-12 bg-white border-2 border-primary/20 rounded-xl focus:outline-none focus:border-primary transition-all font-bold text-lg"
                      value={correction}
                      onChange={(e) => setCorrection(e.target.value)}
                      autoFocus
                    />
                    <i className="fas fa-keyboard absolute right-4 top-1/2 -translate-y-1/2 text-gray-300"></i>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={handleSubmitCorrection} 
                      disabled={!correction.trim()}
                      className="flex-1 bg-primary disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-100 transition-all hover:bg-blue-600"
                    >
                      Save & Train
                    </button>
                    <button 
                      onClick={() => setShowCorrection(false)} 
                      className="bg-gray-200 text-gray-600 px-6 py-3 rounded-xl font-bold hover:bg-gray-300 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Success Message */}
          {isSent && (
            <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl text-center font-bold text-sm animate-bounce">
              <i className="fas fa-check-circle mr-1"></i> Data recorded. Model will be optimized using this reference.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResultCard;