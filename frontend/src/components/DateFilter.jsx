import React, { useMemo } from 'react';
import { Calendar } from 'lucide-react';

export function generateMonthOptions() {
  const options = [];
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth(); // 0 to 11

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // The system starts from November 2026; previous months are removed
  const START_YEAR = 2026;
  const START_MONTH = 10; // November (0-indexed)

  const endYear = Math.max(curYear, 2026);

  for (let y = START_YEAR; y <= endYear; y++) {
    const startM = (y === START_YEAR) ? START_MONTH : 0;
    // For 2026, include through December so operations can bridge months seamlessly
    const endM = (y === curYear) ? Math.max(curMonth, 11) : 11;
    for (let m = startM; m <= endM; m++) {
      const val = `${y}-${String(m + 1).padStart(2, '0')}`;
      const isCurrent = (y === curYear && m === curMonth);
      options.push({
        value: val,
        label: `${monthNames[m]} ${y}${isCurrent ? ' (This Month)' : ''}`,
        name: `${monthNames[m]} ${y}`
      });
    }
  }
  return options;
}

export default function DateFilter({
  activeFilter = 'today',
  onFilterChange,
  selectedMonth = '',
  onMonthChange,
  startDate,
  endDate,
  onCustomDateChange
}) {
  const monthOptions = useMemo(() => generateMonthOptions(), []);

  const QUICK_PRESETS = [
    { id: 'today', label: 'Today' },
    { id: 'yesterday', label: 'Yesterday' },
    { id: '7days', label: 'Last 7 Days' },
  ];

  const isMonthActive = activeFilter === 'month' || activeFilter === 'this_month';

  return (
    <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
      <div className="flex items-center gap-1 border-r border-slate-200 dark:border-slate-700 pr-2 mr-1">
        <Calendar className="w-4 h-4 text-slate-400 ml-1.5" />
      </div>

      {/* Quick Day Presets */}
      <div className="flex items-center gap-1">
        {QUICK_PRESETS.map(preset => (
          <button
            key={preset.id}
            onClick={() => onFilterChange(preset.id)}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
              activeFilter === preset.id
                ? 'bg-sky-600 text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Dynamic Month Selector Dropdown */}
      <div className="flex items-center gap-1 pl-1 border-l border-slate-200 dark:border-slate-700/80">
        <select
          value={isMonthActive ? selectedMonth : ''}
          onChange={e => {
            if (e.target.value && onMonthChange) {
              onMonthChange(e.target.value);
            }
          }}
          className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
            isMonthActive
              ? 'bg-sky-600 text-white border-sky-600 shadow-xs font-bold'
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-sky-400'
          }`}
          title="Select any month to view and download PDF report"
        >
          <option value="" disabled className="text-slate-400 bg-white dark:bg-slate-900">
            📅 Select Month...
          </option>
          {monthOptions.map(opt => (
            <option
              key={opt.value}
              value={opt.value}
              className="text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 font-medium"
            >
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Custom Date Range Button */}
      <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-700/80 pl-1">
        <button
          onClick={() => onFilterChange('custom')}
          className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
            activeFilter === 'custom'
              ? 'bg-sky-600 text-white shadow-xs font-semibold'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          Custom
        </button>
      </div>

      {activeFilter === 'custom' && (
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700 text-xs">
          <input
            type="date"
            value={startDate || ''}
            onChange={e => onCustomDateChange(e.target.value, endDate)}
            className="px-2 py-1 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-mono"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={endDate || ''}
            onChange={e => onCustomDateChange(startDate, e.target.value)}
            className="px-2 py-1 rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-mono"
          />
        </div>
      )}
    </div>
  );
}
