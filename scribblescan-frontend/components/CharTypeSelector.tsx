import React from 'react';

interface CharTypeSelectorProps {
  value: string;
  onChange: (val: string) => void;
}

const CharTypeSelector: React.FC<CharTypeSelectorProps> = ({ value, onChange }) => {
  const types = [
    // Sửa ID khớp với Backend: digit, letter, special
    { id: 'letter', label: 'Letters (A-Z)', icon: 'fa-font' },    // Backend: 'letter'
    { id: 'digit', label: 'Numbers (0-9)', icon: 'fa-hashtag' },  // Backend: 'digit'
    { id: 'special', label: 'Special (!@#)', icon: 'fa-at' },     // Backend: 'special'
  ];

  return (
    <div className="bg-white p-4 rounded-xl shadow-custom mb-6 border border-gray-100">
      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">
        AI Context Model
      </h4>
      <div className="grid grid-cols-3 gap-2"> {/* Đổi thành 3 cột cho đẹp */}
        {types.map((type) => (
          <button
            key={type.id}
            onClick={() => onChange(type.id)}
            className={`flex flex-col md:flex-row items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all text-sm font-bold
              ${value === type.id 
                ? 'border-primary bg-blue-50 text-primary' 
                : 'border-transparent bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
          >
            <i className={`fas ${type.icon}`}></i>
            <span>{type.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default CharTypeSelector;