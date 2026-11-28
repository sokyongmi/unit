import React from 'react';
import { Trash2, X, ArrowUpRight } from 'lucide-react';
import { UNIT_CATEGORIES } from '../data/units';

export interface FavoritePair {
  id: string;
  categoryId: string;
  fromUnitId: string;
  toUnitId: string;
}

export interface HistoryEntry {
  id: string;
  categoryId: string;
  fromUnitId: string;
  toUnitId: string;
  fromValueFormatted: string;
  toValueFormatted: string;
  rawFromValue: string;
  timestamp: number;
}

interface SavedAndHistoryProps {
  favorites: FavoritePair[];
  history: HistoryEntry[];
  onApplyPair: (categoryId: string, fromUnitId: string, toUnitId: string, value?: string) => void;
  onRemoveFavorite: (id: string) => void;
  onClearHistory: () => void;
  onRemoveHistoryItem: (id: string) => void;
}

function getUnitLabel(categoryId: string, unitId: string) {
  const cat = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  const unit = cat?.units.find((u) => u.id === unitId);
  return {
    categoryName: cat?.name ?? categoryId,
    unitName: unit?.name ?? unitId,
    symbol: unit?.symbol ?? unitId,
  };
}

function formatTimeAgo(ts: number): string {
  const diffSec = Math.floor((Date.now() - ts) / 1000);
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}시간 전`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export const SavedAndHistory: React.FC<SavedAndHistoryProps> = ({
  favorites,
  history,
  onApplyPair,
  onRemoveFavorite,
  onClearHistory,
  onRemoveHistoryItem,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Pinned Favorites */}
      <section
        id="favorites-section"
        aria-label="자주 쓰는 단위 조합"
        className="bg-white dark:bg-[#14171D] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              자주 쓰는 조합
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              클릭하면 해당 카테고리와 단위로 즉시 전환됩니다
            </p>
          </div>
          <span className="text-xs font-mono-tabular text-zinc-400 dark:text-zinc-500">
            {favorites.length}개
          </span>
        </div>

        {favorites.length === 0 ? (
          <div className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            저장된 즐겨찾기 조합이 없습니다. 상단 변환기에서 ‘조합 즐겨찾기’를 눌러 추가해 보세요.
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {favorites.map((fav) => {
              const from = getUnitLabel(fav.categoryId, fav.fromUnitId);
              const to = getUnitLabel(fav.categoryId, fav.toUnitId);
              return (
                <li
                  key={fav.id}
                  className="py-2.5 flex items-center justify-between gap-3 group"
                >
                  <button
                    type="button"
                    onClick={() => onApplyPair(fav.categoryId, fav.fromUnitId, fav.toUnitId)}
                    className="flex-1 text-left flex items-center justify-between gap-2 py-1 px-2 -ml-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-[#191D25] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 truncate">
                        <span>{from.unitName}</span>
                        <span className="text-zinc-400 font-mono-tabular text-xs">
                          ({from.symbol})
                        </span>
                        <span className="text-zinc-400">→</span>
                        <span>{to.unitName}</span>
                        <span className="text-zinc-400 font-mono-tabular text-xs">
                          ({to.symbol})
                        </span>
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {from.categoryName}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0 transition-colors" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(fav.id)}
                    aria-label="즐겨찾기 삭제"
                    className="p-1.5 rounded text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Conversion History */}
      <section
        id="history-section"
        aria-label="최근 변환 기록"
        className="bg-white dark:bg-[#14171D] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              최근 변환 기록
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              저장한 변환 내역을 다시 불러올 수 있습니다
            </p>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>전체 비우기</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            아직 저장된 변환 기록이 없습니다. ‘기록 저장’ 버튼을 눌러 주요 계산 결과를 보관하세요.
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {history.map((item) => {
              const from = getUnitLabel(item.categoryId, item.fromUnitId);
              const to = getUnitLabel(item.categoryId, item.toUnitId);
              return (
                <li
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 group"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onApplyPair(
                        item.categoryId,
                        item.fromUnitId,
                        item.toUnitId,
                        item.rawFromValue
                      )
                    }
                    className="flex-1 text-left py-1 px-2 -ml-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-[#191D25] transition-colors cursor-pointer min-w-0"
                  >
                    <div className="flex items-baseline gap-2 font-mono-tabular text-sm text-zinc-900 dark:text-zinc-100 truncate">
                      <span className="font-semibold">
                        {item.fromValueFormatted} {from.symbol}
                      </span>
                      <span className="text-zinc-400">=</span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {item.toValueFormatted} {to.symbol}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{from.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTimeAgo(item.timestamp)}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveHistoryItem(item.id)}
                    aria-label="기록 항목 삭제"
                    className="p-1.5 rounded text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
