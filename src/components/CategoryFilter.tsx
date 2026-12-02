"use client";

import { BlogCategory, blogCategories } from "@/lib/blogData";

interface CategoryFilterProps {
    activeCategory: BlogCategory | "All";
    onCategoryChange: (category: BlogCategory | "All") => void;
}

export default function CategoryFilter({ activeCategory, onCategoryChange }: CategoryFilterProps) {
    const categories: (BlogCategory | "All")[] = ["All", ...blogCategories];

    return (
        <div className="flex flex-wrap gap-2 sm:gap-2.5 items-center">
            {categories.map((cat) => {
                const isSelected = activeCategory === cat;
                return (
                    <button
                        key={cat}
                        onClick={() => onCategoryChange(cat)}
                        className={`apple-button px-4 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-tight transition-all duration-150 active:scale-95 ${
                            isSelected
                                ? "bg-slate-900 text-white shadow-sm ring-1 ring-slate-900"
                                : "bg-white/80 border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                        }`}
                    >
                        {cat}
                    </button>
                );
            })}
        </div>
    );
}
