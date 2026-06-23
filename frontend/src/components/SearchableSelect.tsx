import { FC, useState, useRef, useEffect, useMemo } from "react";

// ────────────────────────────────────────────────────────────
// SearchableSelect — filterable dropdown for large option lists
// ────────────────────────────────────────────────────────────

export interface SearchableOption {
  value: string;
  label: string;
  subtitle?: string;
}

interface SearchableSelectProps {
  label?: string;
  options: SearchableOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  allowCustom?: boolean;
}

export const SearchableSelect: FC<SearchableSelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = "Search…",
  disabled = false,
  error,
  allowCustom = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Display text = selected option label or value
  const displayLabel = useMemo(() => {
    const match = options.find((o) => o.value === value);
    return match?.label || value;
  }, [options, value]);

  // Filtered options
  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    const term = search.toLowerCase();
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(term) ||
        (o.subtitle && o.subtitle.toLowerCase().includes(term)),
    );
  }, [options, search]);

  // Reset highlight when list changes
  useEffect(() => setHighlightIdx(0), [filtered.length]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const select = (val: string) => {
    onChange(val);
    setIsOpen(false);
    setSearch("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[highlightIdx]) select(filtered[highlightIdx].value);
      else if (allowCustom && search.trim()) select(search.trim());
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setSearch("");
    }
  };

  return (
    <div className="flex flex-col" ref={containerRef}>
      {label && (
        <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}

      <div className="relative">
        {/* Trigger / input */}
        <input
          ref={inputRef}
          type="text"
          value={isOpen ? search : displayLabel}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => {
            setIsOpen(true);
            setSearch("");
          }}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className={`
            w-full px-3.5 py-2 text-sm border rounded-lg
            bg-white dark:bg-dark-800
            text-gray-900 dark:text-white
            placeholder:text-gray-400 dark:placeholder:text-gray-500
            border-gray-300 dark:border-dark-600
            focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
            dark:focus:ring-primary-400/30 dark:focus:border-primary-400
            transition-colors duration-150
            ${error ? "border-rose-400 focus:ring-rose-500/30 focus:border-rose-500" : ""}
            ${disabled ? "opacity-50 cursor-not-allowed bg-gray-50 dark:bg-dark-900" : ""}
          `}
        />

        {/* Clear button */}
        {value && !disabled && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => { onChange(""); setSearch(""); inputRef.current?.focus(); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Dropdown list */}
        {isOpen && !disabled && (
          <ul className="absolute z-50 mt-1 w-full max-h-56 overflow-auto rounded-lg border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800 shadow-dropdown py-1">
            {filtered.length > 0 ? (
              filtered.map((opt, idx) => (
                <li
                  key={opt.value}
                  onMouseDown={() => select(opt.value)}
                  onMouseEnter={() => setHighlightIdx(idx)}
                  className={`
                    px-3.5 py-2 text-sm cursor-pointer transition-colors
                    ${idx === highlightIdx ? "bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300" : "text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-dark-700"}
                    ${opt.value === value ? "font-medium" : ""}
                  `}
                >
                  <span>{opt.label}</span>
                  {opt.subtitle && (
                    <span className="block text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      {opt.subtitle}
                    </span>
                  )}
                </li>
              ))
            ) : (
              <li className="px-3.5 py-3 text-sm text-gray-400 text-center">
                {allowCustom && search.trim()
                  ? `Press Enter to use "${search.trim()}"`
                  : "No matches found"}
              </li>
            )}
          </ul>
        )}
      </div>

      {error && (
        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>
      )}
    </div>
  );
};
