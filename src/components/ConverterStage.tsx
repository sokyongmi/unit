import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  Copy,
  RotateCcw,
  Star,
} from 'lucide-react';
import {
  PrecisionMode,
  UnitCategory,
  UnitDef,
  formatNumberForDisplay,
  getFormulaDescription,
} from '../data/units';
import { copyToClipboard } from '../utils/clipboard';

interface ConverterStageProps {
  category: UnitCategory;
  fromUnit: UnitDef;
  toUnit: UnitDef;
  fromInputValue: string;
  toInputValue: string;
  activeSide: 'from' | 'to';
  numericFromValue: number;
  numericToValue: number;
  precision: PrecisionMode;
  isFavorite: boolean;
  onChangeFromValue: (val: string) => void;
  onChangeToValue: (val: string) => void;
  onFocusSide: (side: 'from' | 'to') => void;
  onSelectFromUnit: (unitId: string) => void;
  onSelectToUnit: (unitId: string) => void;
  onSwapUnits: () => void;
  onChangePrecision: (mode: PrecisionMode) => void;
  onToggleFavorite: () => void;
  onSaveToHistory: () => void;
  onResetValue: () => void;
}

const PRECISION_OPTIONS: { id: PrecisionMode; label: string }[] = [
  { id: 'auto', label: '자동 정밀도' },
  { id: 'fixed2', label: '소수 2자리' },
  { id: 'fixed4', label: '소수 4자리' },
  { id: 'fixed6', label: '소수 6자리' },
  { id: 'scientific', label: '과학 표기' },
];

export const ConverterStage: React.FC<ConverterStageProps> = ({
  category,
  fromUnit,
  toUnit,
  fromInputValue,
  toInputValue,
  activeSide,
  numericFromValue,
  numericToValue,
  precision,
  isFavorite,
  onChangeFromValue,
  onChangeToValue,
  onFocusSide,
  onSelectFromUnit,
  onSelectToUnit,
  onSwapUnits,
  onChangePrecision,
  onToggleFavorite,
  onSaveToHistory,
  onResetValue,
}) => {
  const [copiedTarget, setCopiedTarget] = useState<
    'from-value' | 'to-value' | 'from-full' | 'to-full' | null
  >(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const formula = getFormulaDescription(category, fromUnit, toUnit);

  const displayedFrom =
    activeSide === 'from'
      ? fromInputValue
      : Number.isFinite(numericFromValue)
        ? formatNumberForDisplay(numericFromValue, precision)
        : '';

  const displayedTo =
    activeSide === 'to'
      ? toInputValue
      : Number.isFinite(numericToValue)
        ? formatNumberForDisplay(numericToValue, precision)
        : '';

  const handleCopy = async (side: 'from' | 'to', includeUnit: boolean) => {
    const val = side === 'from' ? numericFromValue : numericToValue;
    const unit = side === 'from' ? fromUnit : toUnit;
    if (!Number.isFinite(val)) return;

    const formatted = formatNumberForDisplay(val, precision);
    const textToCopy = includeUnit
      ? `${formatted} ${unit.symbol}`
      : formatted.replace(/,/g, '');

    const ok = await copyToClipboard(textToCopy);
    if (ok) {
      const target = includeUnit ? `${side}-full` : `${side}-value`;
      setCopiedTarget(target as 'from-value' | 'to-value' | 'from-full' | 'to-full');
      setTimeout(() => setCopiedTarget(null), 1600);
    }
  };

  const handleSaveRecord = () => {
    if (!Number.isFinite(numericFromValue) || !Number.isFinite(numericToValue)) return;
    onSaveToHistory();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1600);
  };

  return (
    <section
      aria-label="단위 변환 콘솔"
      className="bg-white dark:bg-[#14171D] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sm:p-7"
    >
      {/* Category Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {category.name} 변환
            </h1>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">·</span>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {category.units.length}개 단위 지원
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {category.shortDesc}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleFavorite}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isFavorite
                ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-300'
                : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                isFavorite ? 'fill-amber-500 text-amber-500' : ''
              }`}
            />
            <span>{isFavorite ? '즐겨찾기됨' : '조합 즐겨찾기'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveRecord}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {savedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">기록 저장됨</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>기록 저장</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bidirectional Input & Output Stage */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-stretch gap-4">
        {/* FROM Panel */}
        <div
          className={`flex flex-col justify-between p-4 sm:p-5 rounded-lg border transition-colors ${
            activeSide === 'from'
              ? 'bg-zinc-50/70 dark:bg-[#191D25] border-blue-600/50 dark:border-blue-500/50'
              : 'bg-zinc-50/40 dark:bg-[#11141A] border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              기준 값 (From)
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 truncate">
              {fromUnit.system}
            </span>
          </div>

          <div className="mb-4">
            <label htmlFor="from-unit-select" className="sr-only">
              기준 단위 선택
            </label>
            <select
              id="from-unit-select"
              value={fromUnit.id}
              onChange={(e) => onSelectFromUnit(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-semibold bg-white dark:bg-[#0D0F13] border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
            <label htmlFor="from-value-input" className="sr-only">
              변환할 기준 숫자 입력
            </label>
            <input
              id="from-value-input"
              type="text"
              inputMode="decimal"
              value={displayedFrom}
              onFocus={() => onFocusSide('from')}
              onChange={(e) => onChangeFromValue(e.target.value)}
              placeholder="0"
              className="w-full min-w-0 bg-transparent text-3xl sm:text-4xl font-semibold tracking-tight font-mono-tabular text-zinc-900 dark:text-zinc-50 focus:outline-none placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
            />
            <span className="text-sm font-mono-tabular font-medium text-zinc-500 dark:text-zinc-400 shrink-0 ml-1">
              {fromUnit.symbol}
            </span>
            <button
              type="button"
              onClick={() => handleCopy('from', false)}
              disabled={!Number.isFinite(numericFromValue)}
              title="값 복사"
              aria-label="기준 값 복사"
              className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700/80 bg-white dark:bg-[#0D0F13] text-zinc-500 hover:text-zinc-900 hover:border-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:border-zinc-600 disabled:opacity-40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {copiedTarget === 'from-value' ? (
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {category.quickValues.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    onFocusSide('from');
                    onChangeFromValue(String(preset));
                  }}
                  className="px-2 py-1 text-xs font-mono-tabular font-medium rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D0F13] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
                >
                  {preset.toLocaleString('ko-KR')}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onResetValue}
                title="입력 초기화"
                aria-label="입력 초기화"
                className="p-1.5 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleCopy('from', true)}
                disabled={!Number.isFinite(numericFromValue)}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedTarget === 'from-full' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-600 dark:text-emerald-400">복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>단위 포함 복사</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Center Swap Button */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onSwapUnits}
            title="기준 단위와 변환 단위 맞바꾸기"
            aria-label="단위 맞바꾸기"
            className="group w-11 h-11 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#191D25] text-zinc-600 dark:text-zinc-300 hover:border-blue-600 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400 flex items-center justify-center transition-all duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ArrowLeftRight className="w-4 h-4 transition-transform duration-150 group-hover:rotate-180 lg:rotate-0 rotate-90" />
          </button>
        </div>

        {/* TO Panel */}
        <div
          className={`flex flex-col justify-between p-4 sm:p-5 rounded-lg border transition-colors ${
            activeSide === 'to'
              ? 'bg-zinc-50/70 dark:bg-[#191D25] border-blue-600/50 dark:border-blue-500/50'
              : 'bg-zinc-50/40 dark:bg-[#11141A] border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              변환 결과 (To)
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 truncate">
              {toUnit.system}
            </span>
          </div>

          <div className="mb-4">
            <label htmlFor="to-unit-select" className="sr-only">
              변환할 대상 단위 선택
            </label>
            <select
              id="to-unit-select"
              value={toUnit.id}
              onChange={(e) => onSelectToUnit(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-semibold bg-white dark:bg-[#0D0F13] border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
            <label htmlFor="to-value-input" className="sr-only">
              변환된 결과 숫자 (직접 수정하여 역계산 가능)
            </label>
            <input
              id="to-value-input"
              type="text"
              inputMode="decimal"
              value={displayedTo}
              onFocus={() => onFocusSide('to')}
              onChange={(e) => onChangeToValue(e.target.value)}
              placeholder="0"
              className="w-full min-w-0 bg-transparent text-3xl sm:text-4xl font-semibold tracking-tight font-mono-tabular text-blue-600 dark:text-blue-400 focus:outline-none placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
            />
            <span className="text-sm font-mono-tabular font-medium text-zinc-500 dark:text-zinc-400 shrink-0 ml-1">
              {toUnit.symbol}
            </span>
            <button
              type="button"
              onClick={() => handleCopy('to', false)}
              disabled={!Number.isFinite(numericToValue)}
              title="값 복사"
              aria-label="변환 결과 값 복사"
              className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700/80 bg-white dark:bg-[#0D0F13] text-zinc-500 hover:text-blue-600 hover:border-blue-300 dark:text-zinc-400 dark:hover:text-blue-400 dark:hover:border-blue-500/60 disabled:opacity-40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {copiedTarget === 'to-value' ? (
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {copiedTarget === 'to-value' ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  수치가 클립보드에 복사되었습니다
                </span>
              ) : (
                '결과 칸을 직접 입력하면 역변환됩니다'
              )}
            </span>

            <button
              type="button"
              onClick={() => handleCopy('to', true)}
              disabled={!Number.isFinite(numericToValue)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {copiedTarget === 'to-full' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>단위 포함 복사</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Formula & Precision Bar */}
      <div className="mt-5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
          <span className="font-medium text-zinc-500 dark:text-zinc-400">
            환산 공식
          </span>
          <span className="font-mono-tabular font-semibold text-zinc-900 dark:text-zinc-100">
            {formula.primary}
          </span>
          {formula.secondary && (
            <>
              <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-tabular text-zinc-500 dark:text-zinc-400">
                {formula.secondary}
              </span>
            </>
          )}
        </div>

        {/* Precision Segmented Control */}
        <div
          role="group"
          aria-label="표시 정밀도 설정"
          className="inline-flex items-center gap-1 p-1 bg-zinc-100 dark:bg-[#0D0F13] border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-x-auto max-w-full"
        >
          {PRECISION_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangePrecision(opt.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                precision === opt.id
                  ? 'bg-white dark:bg-[#1E232D] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
