import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Clock,
  Cpu,
  Flame,
  Gauge,
  Grid2x2,
  HardDrive,
  Moon,
  Ruler,
  Scale,
  Search,
  Sun,
  Thermometer,
  Wind,
  Zap,
  Beaker,
  X,
} from 'lucide-react';
import {
  PrecisionMode,
  UNIT_CATEGORIES,
  UnitCategory,
  UnitDef,
  convertUnitValue,
  formatNumberForDisplay,
  formatRawInput,
} from './data/units';
import { ConverterStage } from './components/ConverterStage';
import { AllUnitsTable } from './components/AllUnitsTable';
import {
  FavoritePair,
  HistoryEntry,
  SavedAndHistory,
} from './components/SavedAndHistory';

const DEFAULT_FAVORITES: FavoritePair[] = [
  { id: 'area-pyeong-m2', categoryId: 'area', fromUnitId: 'pyeong', toUnitId: 'm2' },
  { id: 'temp-C-F', categoryId: 'temperature', fromUnitId: 'C', toUnitId: 'F' },
  { id: 'mass-kg-geun', categoryId: 'mass', fromUnitId: 'kg', toUnitId: 'geun' },
  { id: 'data-GB-GiB', categoryId: 'data', fromUnitId: 'GB', toUnitId: 'GiB' },
];

const FAVORITES_STORAGE_KEY = 'precision_unit_favorites_v1';
const HISTORY_STORAGE_KEY = 'precision_unit_history_v1';
const THEME_STORAGE_KEY = 'precision_unit_theme_v1';

function getCategoryIcon(categoryId: string) {
  switch (categoryId) {
    case 'length':
      return Ruler;
    case 'area':
      return Grid2x2;
    case 'mass':
      return Scale;
    case 'temperature':
      return Thermometer;
    case 'volume':
      return Beaker;
    case 'data':
      return HardDrive;
    case 'speed':
      return Wind;
    case 'time':
      return Clock;
    case 'pressure':
      return Gauge;
    case 'energy':
      return Flame;
    case 'power':
      return Zap;
    case 'angle':
      return Compass;
    default:
      return Cpu;
  }
}

function parseNumericString(raw: string): number {
  const cleaned = raw.replace(/,/g, '').trim();
  if (cleaned === '' || cleaned === '-' || cleaned === '.' || cleaned === '-.') {
    return NaN;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [categoryId, setCategoryId] = useState<string>('area');
  const activeCategory: UnitCategory = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === categoryId) ?? UNIT_CATEGORIES[0],
    [categoryId]
  );

  const [fromUnitId, setFromUnitId] = useState<string>(activeCategory.defaultFromId);
  const [toUnitId, setToUnitId] = useState<string>(activeCategory.defaultToId);
  const [activeSide, setActiveSide] = useState<'from' | 'to'>('from');
  const [fromInputValue, setFromInputValue] = useState<string>(activeCategory.defaultValue);
  const [toInputValue, setToInputValue] = useState<string>('');
  const [precision, setPrecision] = useState<PrecisionMode>('auto');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  const [favorites, setFavorites] = useState<FavoritePair[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_FAVORITES;
  });

  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore
    }
  }, [favorites]);

  // Persist history
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore
    }
  }, [history]);

  // Keyboard shortcut '/' to focus unit search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const fromUnit: UnitDef = useMemo(
    () =>
      activeCategory.units.find((u) => u.id === fromUnitId) ??
      activeCategory.units[0],
    [activeCategory, fromUnitId]
  );

  const toUnit: UnitDef = useMemo(
    () =>
      activeCategory.units.find((u) => u.id === toUnitId) ??
      activeCategory.units[1] ??
      activeCategory.units[0],
    [activeCategory, toUnitId]
  );

  // Bidirectional calculation
  const numericFromValue = useMemo(() => {
    if (activeSide === 'from') {
      return parseNumericString(fromInputValue);
    }
    const parsedTo = parseNumericString(toInputValue);
    return Number.isFinite(parsedTo) ? convertUnitValue(parsedTo, toUnit, fromUnit) : NaN;
  }, [activeSide, fromInputValue, toInputValue, fromUnit, toUnit]);

  const numericToValue = useMemo(() => {
    if (activeSide === 'to') {
      return parseNumericString(toInputValue);
    }
    const parsedFrom = parseNumericString(fromInputValue);
    return Number.isFinite(parsedFrom) ? convertUnitValue(parsedFrom, fromUnit, toUnit) : NaN;
  }, [activeSide, fromInputValue, toInputValue, fromUnit, toUnit]);

  // Search across all categories & units
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { category: UnitCategory; unit: UnitDef }[] = [];
    for (const cat of UNIT_CATEGORIES) {
      for (const unit of cat.units) {
        const haystacks = [
          cat.name.toLowerCase(),
          unit.name.toLowerCase(),
          unit.symbol.toLowerCase(),
          ...(unit.keywords?.map((k) => k.toLowerCase()) ?? []),
        ];
        if (haystacks.some((h) => h.includes(q))) {
          results.push({ category: cat, unit });
        }
      }
    }
    return results.slice(0, 12);
  }, [searchQuery]);

  const handleSelectCategory = (nextCatId: string) => {
    const cat = UNIT_CATEGORIES.find((c) => c.id === nextCatId);
    if (!cat) return;
    setCategoryId(cat.id);
    setFromUnitId(cat.defaultFromId);
    setToUnitId(cat.defaultToId);
    setActiveSide('from');
    setFromInputValue(cat.defaultValue);
    setToInputValue('');
  };

  const handleSelectSearchResult = (cat: UnitCategory, unit: UnitDef) => {
    setCategoryId(cat.id);
    setFromUnitId(unit.id);
    // Pick a different sensible default target unit
    const fallbackTo =
      unit.id !== cat.defaultToId
        ? cat.defaultToId
        : unit.id !== cat.defaultFromId
          ? cat.defaultFromId
          : cat.units.find((u) => u.id !== unit.id)?.id ?? unit.id;
    setToUnitId(fallbackTo);
    setActiveSide('from');
    setFromInputValue(cat.defaultValue);
    setToInputValue('');
    setSearchQuery('');
  };

  const handleFocusSide = (side: 'from' | 'to') => {
    if (side === activeSide) return;
    if (side === 'to') {
      setToInputValue(Number.isFinite(numericToValue) ? formatRawInput(numericToValue) : '');
    } else {
      setFromInputValue(
        Number.isFinite(numericFromValue) ? formatRawInput(numericFromValue) : ''
      );
    }
    setActiveSide(side);
  };

  const handleChangeFromValue = (val: string) => {
    setActiveSide('from');
    setFromInputValue(val);
  };

  const handleChangeToValue = (val: string) => {
    setActiveSide('to');
    setToInputValue(val);
  };

  const handleSwapUnits = () => {
    const prevFrom = fromUnit.id;
    const prevTo = toUnit.id;
    setFromUnitId(prevTo);
    setToUnitId(prevFrom);
    if (activeSide === 'to') {
      const val = Number.isFinite(numericToValue) ? formatRawInput(numericToValue) : '';
      setActiveSide('from');
      setFromInputValue(val);
    }
  };

  const currentFavoriteId = `${activeCategory.id}-${fromUnit.id}-${toUnit.id}`;
  const isFavorite = favorites.some(
    (f) =>
      f.categoryId === activeCategory.id &&
      f.fromUnitId === fromUnit.id &&
      f.toUnitId === toUnit.id
  );

  const handleToggleFavorite = () => {
    if (isFavorite) {
      setFavorites((prev) =>
        prev.filter(
          (f) =>
            !(
              f.categoryId === activeCategory.id &&
              f.fromUnitId === fromUnit.id &&
              f.toUnitId === toUnit.id
            )
        )
      );
    } else {
      setFavorites((prev) => [
        {
          id: currentFavoriteId,
          categoryId: activeCategory.id,
          fromUnitId: fromUnit.id,
          toUnitId: toUnit.id,
        },
        ...prev,
      ]);
    }
  };

  const handleSaveToHistory = () => {
    if (!Number.isFinite(numericFromValue) || !Number.isFinite(numericToValue)) return;
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      categoryId: activeCategory.id,
      fromUnitId: fromUnit.id,
      toUnitId: toUnit.id,
      fromValueFormatted: formatNumberForDisplay(numericFromValue, precision),
      toValueFormatted: formatNumberForDisplay(numericToValue, precision),
      rawFromValue: formatRawInput(numericFromValue),
      timestamp: Date.now(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 20));
  };

  const handleApplyPair = (
    catId: string,
    fId: string,
    tId: string,
    value?: string
  ) => {
    const cat = UNIT_CATEGORIES.find((c) => c.id === catId);
    if (!cat) return;
    setCategoryId(cat.id);
    setFromUnitId(fId);
    setToUnitId(tId);
    setActiveSide('from');
    setFromInputValue(value ?? cat.defaultValue);
    setToInputValue('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0D0F13]/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#converter-stage"
            className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 whitespace-nowrap shrink-0"
          >
            정밀 단위 변환기
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="주요 섹션 이동"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400"
          >
            <a
              href="#converter-stage"
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              변환기
            </a>
            <a
              href="#all-units-table"
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              전체 비교표
            </a>
            <a
              href="#favorites-section"
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              즐겨찾기
            </a>
            <a
              href="#history-section"
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              변환 기록
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#14171D] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>라이트 모드</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-zinc-600" />
                  <span>다크 모드</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Sidebar: Search & Categories */}
          <aside
            aria-label="단위 카테고리 및 검색"
            className="w-full lg:w-64 shrink-0 lg:sticky lg:top-24 space-y-4"
          >
            {/* Global Unit Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="unit-search-input" className="sr-only">
                전체 단위 검색
              </label>
              <input
                ref={searchInputRef}
                id="unit-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="단위 검색 (예: 평, kg, °F)"
                className="w-full pl-9 pr-8 py-2.5 text-sm bg-white dark:bg-[#14171D] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden lg:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono-tabular text-zinc-400 border border-zinc-200 dark:border-zinc-700 rounded">
                  /
                </kbd>
              )}

              {/* Search Results Dropdown */}
              {searchQuery.trim() !== '' && (
                <div className="absolute left-0 right-0 mt-1.5 z-20 bg-white dark:bg-[#14171D] border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-lg overflow-hidden">
                  {searchResults.length === 0 ? (
                    <div className="px-3.5 py-4 text-xs text-zinc-500 dark:text-zinc-400 text-center">
                      일치하는 단위가 없습니다
                    </div>
                  ) : (
                    <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70 max-h-72 overflow-y-auto">
                      {searchResults.map(({ category, unit }) => (
                        <li key={`${category.id}-${unit.id}`}>
                          <button
                            type="button"
                            onClick={() => handleSelectSearchResult(category, unit)}
                            className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-zinc-50 dark:hover:bg-[#191D25] transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                                {unit.name}{' '}
                                <span className="font-mono-tabular text-xs text-zinc-500">
                                  ({unit.symbol})
                                </span>
                              </div>
                              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                                {category.name} · {unit.system}
                              </div>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Horizontal Category Bar */}
            <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-1">
              {UNIT_CATEGORIES.map((cat) => {
                const Icon = getCategoryIcon(cat.id);
                const isActive = cat.id === activeCategory.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white dark:bg-[#14171D] border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Desktop Sidebar Category Menu */}
            <div className="hidden lg:block bg-white dark:bg-[#14171D] border border-zinc-200 dark:border-zinc-800 rounded-xl p-2">
              <div className="px-3 py-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                계측 카테고리
              </div>
              <ul className="space-y-0.5">
                {UNIT_CATEGORIES.map((cat) => {
                  const Icon = getCategoryIcon(cat.id);
                  const isActive = cat.id === activeCategory.id;
                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={`w-full px-3 py-2.5 text-sm font-medium rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400 font-semibold'
                            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-[#191D25]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? 'text-blue-600 dark:text-blue-400'
                                : 'text-zinc-400 dark:text-zinc-500'
                            }`}
                          />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <span className="text-xs font-mono-tabular text-zinc-400 dark:text-zinc-500 shrink-0">
                          {cat.units.length}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Main Content Area */}
          <div id="converter-stage" className="flex-1 min-w-0 space-y-5 w-full">
            <ConverterStage
              category={activeCategory}
              fromUnit={fromUnit}
              toUnit={toUnit}
              fromInputValue={fromInputValue}
              toInputValue={toInputValue}
              activeSide={activeSide}
              numericFromValue={numericFromValue}
              numericToValue={numericToValue}
              precision={precision}
              isFavorite={isFavorite}
              onChangeFromValue={handleChangeFromValue}
              onChangeToValue={handleChangeToValue}
              onFocusSide={handleFocusSide}
              onSelectFromUnit={(id) => setFromUnitId(id)}
              onSelectToUnit={(id) => setToUnitId(id)}
              onSwapUnits={handleSwapUnits}
              onChangePrecision={setPrecision}
              onToggleFavorite={handleToggleFavorite}
              onSaveToHistory={handleSaveToHistory}
              onResetValue={() => {
                setActiveSide('from');
                setFromInputValue('0');
                setToInputValue('');
              }}
            />

            <AllUnitsTable
              category={activeCategory}
              fromUnit={fromUnit}
              toUnit={toUnit}
              baseNumericValue={numericFromValue}
              precision={precision}
              onSelectTargetUnit={(id) => setToUnitId(id)}
            />

            <SavedAndHistory
              favorites={favorites}
              history={history}
              onApplyPair={handleApplyPair}
              onRemoveFavorite={(id) =>
                setFavorites((prev) => prev.filter((f) => f.id !== id))
              }
              onClearHistory={() => setHistory([])}
              onRemoveHistoryItem={(id) =>
                setHistory((prev) => prev.filter((h) => h.id !== id))
              }
            />
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-8">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span>정밀 단위 변환기 · 국제단위계(SI) 및 한국 전통 계측 기준</span>
          <span>브라우저 로컬 저장소에 즐겨찾기 및 기록이 안전하게 보관됩니다</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
