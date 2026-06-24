import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, ChevronDown, X } from 'lucide-react';

interface FilterBarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    selectedCategory: string;
    onCategoryChange: (category: string) => void;
    categories: string[];
    sortBy: string;
    onSortChange: (sort: string) => void;
    totalProducts: number;
}

const SORT_OPTIONS = [
    { label: 'Newest', value: 'Newest' },
    { label: 'Price: Low to High', value: 'Price Low to High' },
    { label: 'Price: High to Low', value: 'Price High to Low' },
    { label: 'Most Popular', value: 'Most Popular' },
];

export default function FilterBar({
    searchQuery,
    onSearchChange,
    selectedCategory,
    onCategoryChange,
    categories,
    sortBy,
    onSortChange,
    totalProducts,
}: FilterBarProps) {
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
        >
            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none" />
                <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 md:py-4 bg-white border border-border-subtle rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all font-medium text-text-primary placeholder:text-placeholder"
                />
            </div>

            {/* Filter Row */}
            <div className="flex flex-col md:flex-row gap-3 md:items-center">
                {/* Categories */}
                <div className="flex-1 overflow-x-auto pb-2">
                    <div className="flex gap-2 min-w-max md:min-w-0 md:flex-wrap">
                        {categories.map((category) => (
                            <motion.button
                                key={category}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => onCategoryChange(category)}
                                className={`px-4 py-2 rounded-lg font-semibold text-sm uppercase tracking-wide transition-all whitespace-nowrap ${
                                    selectedCategory === category
                                        ? 'bg-accent text-white shadow-lg'
                                        : 'bg-white border border-border-subtle text-text-primary hover:border-accent'
                                }`}
                            >
                                {category}
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Sort and Filter Buttons */}
                <div className="flex gap-2">
                    {/* Sort Dropdown */}
                    <div className="relative">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className="px-4 py-2 md:py-3 bg-white border border-border-subtle rounded-lg font-semibold text-sm md:text-base flex items-center gap-2 text-text-primary hover:border-accent transition-all min-w-max"
                        >
                            <Filter className="w-4 h-4" />
                            <span className="hidden md:inline">Sort</span>
                            <ChevronDown
                                className={`w-4 h-4 transition-transform ${
                                    isFilterOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </motion.button>

                        <AnimatePresence>
                            {isFilterOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute right-0 mt-2 w-64 bg-white border border-border-subtle rounded-xl shadow-premium z-50 overflow-hidden"
                                >
                                    <div className="p-3">
                                        {SORT_OPTIONS.map((option) => (
                                            <motion.button
                                                key={option.value}
                                                onClick={() => {
                                                    onSortChange(option.value);
                                                    setIsFilterOpen(false);
                                                }}
                                                className={`w-full text-left px-4 py-2.5 rounded-lg font-medium text-sm transition-all mb-1 last:mb-0 ${
                                                    sortBy === option.value
                                                        ? 'bg-accent text-white'
                                                        : 'bg-gray-50 text-text-primary hover:bg-gray-100'
                                                }`}
                                            >
                                                {option.label}
                                            </motion.button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Results Info */}
            <div className="text-sm text-text-secondary font-medium">
                Showing{' '}
                <span className="font-bold text-accent">{totalProducts}</span>{' '}
                products
            </div>
        </motion.div>
    );
}
