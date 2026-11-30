import React from 'react';
import { usePosts } from '../context/PostContext';

export const CategoryFilter: React.FC = () => {
  const { categories, selectedCategory, setSelectedCategory, posts } = usePosts();

  // Helper to count published posts per category
  const getCategoryCount = (catId: string, slug: string) => {
    if (catId === 'cat-all' || slug === 'everything') {
      return posts.filter(p => !p.is_draft).length;
    }
    return posts.filter(p => !p.is_draft && (p.category_id === catId || p.category_id === slug)).length;
  };

  return (
    <div className="w-full py-4 border-b border-warm-border dark:border-warm-darkBorder bg-cream-50/50 dark:bg-charcoal-950/50 backdrop-blur-sm sticky top-16 sm:top-20 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Horizontal scroll container */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id || (category.id === 'cat-all' && selectedCategory === 'everything');
            const count = getCategoryCount(category.id, category.slug);

            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all duration-200 flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? 'bg-charcoal-900 text-cream-50 dark:bg-cream-100 dark:text-charcoal-950 shadow-sm scale-105'
                    : 'bg-cream-100 dark:bg-charcoal-900 text-charcoal-700 dark:text-cream-300 hover:bg-cream-200 dark:hover:bg-charcoal-800 border border-warm-border dark:border-warm-darkBorder'
                }`}
              >
                {category.emoji && <span className="text-sm">{category.emoji}</span>}
                <span>{category.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono transition-colors ${
                    isSelected
                      ? 'bg-cream-50/20 text-cream-100 dark:bg-charcoal-900/20 dark:text-charcoal-900'
                      : 'bg-charcoal-900/5 dark:bg-cream-100/10 text-charcoal-500 dark:text-cream-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
};
