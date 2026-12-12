import React, { useMemo, useState } from 'react';
import { MessageSquareQuote, Search } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { SuggestionCard } from '../components/SuggestionCard';
import {
  DashboardAnalytics,
  StudentResponse,
  SuggestionCategory,
} from '../types/dashboard';
import { ALL_SUGGESTION_CATEGORIES } from '../utils/suggestionAnalyzer';

interface StudentVoicesProps {
  analytics: DashboardAnalytics;
  onSelectStudent: (student: StudentResponse) => void;
}

type VoiceSort = 'original' | 'name_asc' | 'name_desc';

export const StudentVoices: React.FC<StudentVoicesProps> = ({
  analytics,
  onSelectStudent,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    SuggestionCategory | 'all'
  >('all');
  const [suggestionSearch, setSuggestionSearch] = useState('');
  const [selectedStudentName, setSelectedStudentName] = useState('all');
  const [sortOrder, setSortOrder] = useState<VoiceSort>('original');

  const allSuggestions = analytics.suggestions.items;

  const studentNameOptions = useMemo(() => {
    return Array.from(new Set(allSuggestions.map((s) => s.name))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [allSuggestions]);

  const filteredSuggestions = useMemo(() => {
    const q = suggestionSearch.trim().toLowerCase();

    const list = allSuggestions.filter((item) => {
      if (
        selectedCategory !== 'all' &&
        item.suggestionCategory !== selectedCategory
      ) {
        return false;
      }

      if (
        selectedStudentName !== 'all' &&
        item.name !== selectedStudentName
      ) {
        return false;
      }

      if (q) {
        const matchText =
          item.suggestion.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q);
        if (!matchText) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortOrder === 'name_asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === 'name_desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      sorted.sort((a, b) => a.rowNumber - b.rowNumber);
    }

    return sorted;
  }, [
    allSuggestions,
    selectedCategory,
    selectedStudentName,
    suggestionSearch,
    sortOrder,
  ]);

  if (allSuggestions.length === 0) {
    return (
      <EmptyState
        icon={MessageSquareQuote}
        title="No written suggestions in current selection"
        description="None of the matching student responses include text in the 'Write here' column."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="araku-card-hover rounded-xl border border-emerald-900/10 bg-white p-5 shadow-xs blue:border-blue-200 dark:border-emerald-800/50 dark:bg-[#0e1e1a]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
              Student Voices
            </h2>
            <p className="mt-0.5 text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
              Complete written suggestions preserved verbatim from the survey ({allSuggestions.length} students submitted feedback)
            </p>
          </div>

          <span className="font-mono text-xs text-emerald-800/75 tabular-nums blue:text-blue-700 dark:text-emerald-300/75">
            Showing {filteredSuggestions.length} of {allSuggestions.length} suggestions
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-emerald-600 text-white shadow-xs blue:bg-blue-600'
                : 'border border-emerald-900/15 bg-white text-emerald-900 hover:bg-emerald-50 blue:border-blue-200 blue:text-blue-900 blue:hover:bg-blue-50 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-200 dark:hover:bg-emerald-900/40'
            }`}
          >
            All suggestions ({allSuggestions.length})
          </button>

          {ALL_SUGGESTION_CATEGORIES.map((category) => {
            const count = analytics.suggestions.categoryCounts[category] ?? 0;
            if (count === 0 && selectedCategory !== category) return null;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                  selectedCategory === category
                    ? 'bg-emerald-600 text-white shadow-xs blue:bg-blue-600'
                    : 'border border-emerald-900/15 bg-white text-emerald-900 hover:bg-emerald-50 blue:border-blue-200 blue:text-blue-900 blue:hover:bg-blue-50 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-200 dark:hover:bg-emerald-900/40'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        {/* Search, Student Name Filter, Sort */}
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-700/50 blue:text-blue-600/60"
              aria-hidden="true"
            />
            <input
              type="search"
              value={suggestionSearch}
              onChange={(e) => setSuggestionSearch(e.target.value)}
              placeholder="Search inside written suggestions..."
              aria-label="Search written suggestions"
              className="h-9 w-full rounded-lg border border-emerald-900/15 bg-[#f6fbf8] pl-8 pr-3 text-xs text-emerald-950 placeholder:text-emerald-700/45 focus:border-emerald-600 focus:bg-white focus:outline-none blue:border-blue-200 blue:bg-blue-50/50 blue:text-slate-900 blue:placeholder:text-slate-400 blue:focus:border-blue-600 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-100"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedStudentName}
              onChange={(e) => setSelectedStudentName(e.target.value)}
              aria-label="Filter by student name"
              className="h-9 w-full rounded-lg border border-emerald-900/15 bg-white px-2.5 text-xs text-emerald-950 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-slate-900 blue:focus:border-blue-600 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-100"
            >
              <option value="all">All students</option>
              {studentNameOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as VoiceSort)}
              aria-label="Sort suggestions"
              className="h-9 w-full rounded-lg border border-emerald-900/15 bg-white px-2.5 text-xs text-emerald-950 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-slate-900 blue:focus:border-blue-600 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-100"
            >
              <option value="original">Original response order</option>
              <option value="name_asc">Student name A–Z</option>
              <option value="name_desc">Student name Z–A</option>
            </select>
          </div>
        </div>
      </section>

      {/* Suggestions Grid */}
      {filteredSuggestions.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredSuggestions.map((student) => (
            <SuggestionCard
              key={student.id}
              student={student}
              onViewStudent={onSelectStudent}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No suggestions match your search"
          description="Try clearing the category filter, student selector, or suggestion search query."
          actionLabel="Clear Voice Filters"
          onAction={() => {
            setSelectedCategory('all');
            setSelectedStudentName('all');
            setSuggestionSearch('');
          }}
        />
      )}
    </div>
  );
};
