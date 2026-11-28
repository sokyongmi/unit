import React, { useState } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import {
  PrecisionMode,
  UnitCategory,
  UnitDef,
  convertUnitValue,
  formatNumberForDisplay,
} from '../data/units';
import { copyToClipboard } from '../utils/clipboard';

interface AllUnitsTableProps {
  category: UnitCategory;
  fromUnit: UnitDef;
  toUnit: UnitDef;
  baseNumericValue: number;
  precision: PrecisionMode;
  onSelectTargetUnit: (unitId: string) => void;
}

export const AllUnitsTable: React.FC<AllUnitsTableProps> = ({
  category,
  fromUnit,
  toUnit,
  baseNumericValue,
  precision,
  onSelectTargetUnit,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [systemFilter, setSystemFilter] = useState<string>('all');

  const systems = Array.from(new Set(category.units.map((u) => u.system)));
  const filteredUnits =
    systemFilter === 'all'
      ? category.units
      : category.units.filter((u) => u.system === systemFilter);

  const handleCopyRow = async (unit: UnitDef, convertedVal: number) => {
    if (!Number.isFinite(convertedVal)) return;
    const numericText = formatNumberForDisplay(convertedVal, precision).replace(/,/g, '');
    const ok = await copyToClipboard(numericText);
    if (ok) {
      setCopiedId(unit.id);
      setTimeout(() => setCopiedId(null), 1400);
    }
  };

  return (
    <section
      id="all-units-table"
      aria-label="전체 단위 일괄 비교표"
      className="bg-white dark:bg-[#14171D] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sm:p-7"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50">
            전체 {category.name} 단위 비교표
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {Number.isFinite(baseNumericValue)
              ? `${formatNumberForDisplay(baseNumericValue, precision)} ${fromUnit.symbol} 기준 모든 단위 환산 결과`
              : '유효한 숫자를 입력하면 모든 단위의 환산값이 표시됩니다'}
          </p>
        </div>

        {systems.length > 1 && (
          <div
            role="group"
            aria-label="단위 체계 필터"
            className="inline-flex items-center gap-1 p-1 bg-zinc-100 dark:bg-[#0D0F13] border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-x-auto max-w-full"
          >
            <button
              type="button"
              onClick={() => setSystemFilter('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                systemFilter === 'all'
                  ? 'bg-white dark:bg-[#1E232D] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              전체
            </button>
            {systems.map((sys) => (
              <button
                key={sys}
                type="button"
                onClick={() => setSystemFilter(sys)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  systemFilter === sys
                    ? 'bg-white dark:bg-[#1E232D] text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {sys}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              <th className="py-2.5 pr-4">단위명</th>
              <th className="py-2.5 px-3 hidden sm:table-cell">단위 체계</th>
              <th className="py-2.5 px-3 text-right">환산 값</th>
              <th className="py-2.5 pl-3 text-right w-28">작업</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70 text-sm">
            {filteredUnits.map((unit) => {
              const converted = Number.isFinite(baseNumericValue)
                ? convertUnitValue(baseNumericValue, fromUnit, unit)
                : NaN;
              const isFrom = unit.id === fromUnit.id;
              const isTo = unit.id === toUnit.id;

              return (
                <tr
                  key={unit.id}
                  className={`transition-colors ${
                    isTo
                      ? 'bg-blue-50/60 dark:bg-blue-500/5'
                      : 'hover:bg-zinc-50 dark:hover:bg-[#191D25]'
                  }`}
                >
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {unit.name}
                      </span>
                      <span className="font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400">
                        {unit.symbol}
                      </span>
                      {isFrom && (
                        <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                          · 기준
                        </span>
                      )}
                      {isTo && (
                        <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                          · 선택됨
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3 hidden sm:table-cell text-xs text-zinc-500 dark:text-zinc-400">
                    {unit.system}
                  </td>

                  <td className="py-3 px-3 text-right font-mono-tabular font-semibold text-zinc-900 dark:text-zinc-100">
                    {Number.isFinite(converted)
                      ? `${formatNumberForDisplay(converted, precision)} ${unit.symbol}`
                      : '—'}
                  </td>

                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopyRow(unit, converted)}
                        disabled={!Number.isFinite(converted)}
                        title="값 복사"
                        aria-label={`${unit.name} 값 복사`}
                        className="p-2 rounded text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        {copiedId === unit.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {!isTo && (
                        <button
                          type="button"
                          onClick={() => onSelectTargetUnit(unit.id)}
                          title="대상 단위로 설정"
                          className="inline-flex items-center gap-0.5 px-2 py-1 text-xs font-medium rounded text-zinc-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>선택</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
