import React from 'react';

const ScanBot: React.FC = () => {
  return (
    <div className="bg-secondary/10 p-5 rounded-2xl border border-secondary/20 flex gap-4 items-start shadow-sm">
      <div className="text-4xl shrink-0">🤖</div>
      <div className="text-sm">
        <p className="font-bold text-secondary mb-1">AI Training Assistant</p>
        <p className="text-gray-500 leading-relaxed italic">
          "I am learning! If I misread your writing, please correct me. Your feedback helps my Python brain get smarter for next time."
        </p>
      </div>
    </div>
  );
};

export default ScanBot;