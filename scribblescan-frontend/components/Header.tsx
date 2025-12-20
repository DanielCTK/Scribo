
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-primary text-white py-6 text-center shadow-custom relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <i className="fas fa-pen-nib absolute top-2 left-4 text-4xl"></i>
        <i className="fas fa-brain absolute bottom-2 right-4 text-4xl"></i>
      </div>
      <h1 className="text-4xl font-bold mb-1 tracking-tight">✍️ ScribbleScan AI</h1>
      <p className="text-lg font-medium opacity-90">Advanced Handwriting-to-Digital Interface</p>
    </header>
  );
};

export default Header;
