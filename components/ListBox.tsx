import React, { useState, useRef, useEffect } from 'react';

interface StyleOption {
  name: string;
  prompt: string;
}

interface StyleGroup {
  group: string;
  options: StyleOption[];
}

interface ListBoxProps {
  groups: StyleGroup[];
  selectedValue: string;
  onSelect: (option: StyleOption) => void;
}

export const ListBox: React.FC<ListBoxProps> = ({ groups, selectedValue, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  const handleSelect = (option: StyleOption) => {
    onSelect(option);
    setIsOpen(false);
  };

  const currentSelectionText = selectedValue === 'Tùy chỉnh' 
    ? 'Tùy chỉnh...' 
    : selectedValue;

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-gray-950 border border-gray-700 rounded-md p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-sm text-left flex justify-between items-center"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate">{currentSelectionText}</span>
        <svg className={`w-5 h-5 text-gray-400 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-gray-900 border border-gray-700 rounded-md shadow-lg max-h-72 overflow-y-auto" role="listbox">
          {groups.map((group) => (
            <div key={group.group} className="py-1">
              <div className="px-3 py-2 text-xs font-bold text-amber-400 uppercase tracking-wider">{group.group}</div>
              <ul>
                {group.options.map((option) => (
                  <li
                    key={option.name}
                    onClick={() => handleSelect(option)}
                    className={`cursor-pointer select-none relative py-2 pl-3 pr-9 text-sm text-gray-300 hover:bg-amber-600 hover:text-black ${selectedValue === option.name ? 'font-semibold text-amber-300' : ''}`}
                    role="option"
                    aria-selected={selectedValue === option.name}
                  >
                    <span className="block truncate">{option.name}</span>
                     {selectedValue === option.name && (
                      <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-amber-500">
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
