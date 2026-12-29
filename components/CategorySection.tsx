import React from 'react';
import { CATEGORIES } from '../lib/constants';
import { Language } from '../lib/types';
import { UI_STRINGS } from '../lib/translations';

interface CategorySectionProps {
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  currentLanguage: Language;
}

const CategorySection: React.FC<CategorySectionProps> = ({ selectedCategory, onSelectCategory, currentLanguage }) => {
  const t = UI_STRINGS[currentLanguage];

  return (
    <div className="bg-white sticky top-[102px] md:top-[64px] z-40 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 md:px-8 overflow-x-auto category-scrollbar py-3.5">
        <div className="flex items-center gap-5 min-w-max">
          <button
            onClick={() => onSelectCategory('all')}
            className={`flex flex-col items-center gap-1.5 transition-colors group shrink-0 ${
              selectedCategory === 'all' ? 'text-oprent-purple' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                selectedCategory === 'all'
                  ? 'bg-oprent-purple text-oprent-yellow shadow-sm'
                  : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
              }`}
            >
              <span className="font-bold text-sm">★</span>
            </div>
            <span className="text-[11px] font-semibold whitespace-nowrap">{t.all}</span>
          </button>

          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category.id)}
              className={`flex flex-col items-center gap-1.5 transition-colors group shrink-0 ${
                selectedCategory === category.id ? 'text-oprent-purple' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  selectedCategory === category.id
                    ? 'bg-oprent-purple text-oprent-yellow shadow-sm'
                    : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
                }`}
              >
                {React.cloneElement(category.icon as React.ReactElement<{ size?: number }>, { size: 18 })}
              </div>
              <span className="text-[11px] font-semibold whitespace-nowrap">{category.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategorySection;
