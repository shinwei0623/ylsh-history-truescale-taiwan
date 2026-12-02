import React, { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, History, Lightbulb, Sparkles } from 'lucide-react';
import { AgeThemeConfig } from '../data/themes';
import { CURATED_COUNTRIES, COUNTRY_LOOKUP_BY_ID } from '../data/countries';
import { HISTORICAL_TERRITORIES, formatArea, getTaiwanMultiple } from '../data/historicalBorders';
import { MISCONCEPTION_PRESETS, QUIZ_QUESTIONS } from '../data/misconceptions';
import {
  HistoricalTerritory,
  LatLon,
  MisconceptionPreset,
  ProjectionId,
} from '../types';
import { TAIWAN_AREA_KM2 } from '../utils/cartography';

/* ---------------------- 1. Dual Country Compare Panel ---------------------- */
interface ComparePanelProps {
  theme: AgeThemeConfig;
  compareCountryId: string;
  onSelectCompareCountry: (id: string) => void;
  onSnapBothToEquator: () => void;
  onOverlapTaiwanOnCompare: () => void;
  comparePos: LatLon;
}

export const ComparePanel: React.FC<ComparePanelProps> = ({
  theme,
  compareCountryId,
  onSelectCompareCountry,
  onSnapBothToEquator,
  onOverlapTaiwanOnCompare,
  comparePos,
}) => {
  const selected = COUNTRY_LOOKUP_BY_ID[compareCountryId] ?? CURATED_COUNTRIES[0];
  const taiwanSharePct = (TAIWAN_AREA_KM2 / selected.areaKm2) * 100;
  const multiple = selected.areaKm2 / TAIWAN_AREA_KM2;

  return (
    <div className="flex flex-col gap-4">
      <div className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}>
        <h3 className={`flex items-center gap-2 text-sm font-bold ${theme.textPrimary}`}>
          <ArrowLeftRight className="h-4 w-4" />
          <span>雙國面積重疊對比實驗</span>
        </h3>
        <p className={`mt-1.5 text-xs leading-relaxed ${theme.textSecondary}`}>
          除了橘色的「台灣」，在地圖上同時顯示第二個藍綠色國家。兩者都能在地圖上自由拖曳到任何緯度或疊在一起！
        </p>

        <div className="mt-3">
          <label htmlFor="compare-country-select" className={`block text-xs font-semibold ${theme.textPrimary}`}>
            選擇對比國家 / 地區
          </label>
          <select
            id="compare-country-select"
            value={compareCountryId}
            onChange={(e) => onSelectCompareCountry(e.target.value)}
            className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm font-medium outline-none ${theme.panelBorder} ${theme.mutedSurfaceBg} ${theme.textPrimary}`}
          >
            {CURATED_COUNTRIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameZh} ({c.nameEn}) — {(c.areaKm2 / 10000).toFixed(1)} 萬 km²
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSnapBothToEquator}
            className={`rounded-lg px-3 py-2 text-xs font-semibold text-white transition-colors ${theme.accentBg} ${theme.accentBgHover}`}
          >
            移至赤道 0° 真實等大
          </button>
          <button
            type="button"
            onClick={onOverlapTaiwanOnCompare}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${theme.panelBorder} ${theme.mutedSurfaceBg} ${theme.textPrimary} hover:opacity-80`}
          >
            將台灣疊上該國
          </button>
        </div>
      </div>

      {/* Side-by-Side True Area Card */}
      <div className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}>
        <div className="flex items-baseline justify-between">
          <h4 className={`text-sm font-bold ${theme.textPrimary}`}>
            台灣 vs {selected.nameZh}
          </h4>
          <span className={`font-mono-tabular text-xs ${theme.textMuted}`}>
            目標緯度：{comparePos.lat.toFixed(1)}°
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
          <div className={`rounded-lg p-3 ${theme.mutedSurfaceBg}`}>
            <span className={theme.textMuted}>台灣真實面積</span>
            <span className={`mt-1 block font-mono-tabular text-base font-bold ${theme.textPrimary}`}>
              3.62 萬 km²
            </span>
            <span className={`text-[11px] ${theme.textMuted}`}>基準單位 = 1.0 個台灣</span>
          </div>
          <div className={`rounded-lg p-3 ${theme.mutedSurfaceBg}`}>
            <span className={theme.textMuted}>{selected.nameZh}真實面積</span>
            <span className={`mt-1 block font-mono-tabular text-base font-bold ${theme.textPrimary}`}>
              {formatArea(selected.areaKm2)}
            </span>
            <span className={`text-[11px] font-semibold ${theme.accentText}`}>
              ≈ {multiple.toFixed(1)} 個台灣
            </span>
          </div>
        </div>

        {/* True Ratio Bar */}
        <div className="mt-3 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className={theme.textSecondary}>台灣佔{selected.nameZh}面積比例</span>
            <span className={`font-mono-tabular font-bold ${theme.textPrimary}`}>
              {taiwanSharePct.toFixed(taiwanSharePct < 1 ? 2 : 1)}%
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full ${theme.accentBg}`}
              style={{ width: `${Math.min(100, Math.max(2, taiwanSharePct))}%` }}
            />
          </div>
        </div>

        <p className={`mt-3 text-xs leading-relaxed ${theme.textSecondary}`}>
          {selected.facts[theme.id]}
        </p>
      </div>
    </div>
  );
};

/* ---------------------- 2. Historical Borders Panel ---------------------- */
interface HistoryPanelProps {
  theme: AgeThemeConfig;
  activeHistory: HistoricalTerritory | null;
  onSelectHistory: (item: HistoricalTerritory | null) => void;
  onMoveTaiwanToHistory: (item: HistoricalTerritory) => void;
  projectionId: ProjectionId;
  onSelectProjection: (id: ProjectionId) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  theme,
  activeHistory,
  onSelectHistory,
  onMoveTaiwanToHistory,
  projectionId,
  onSelectProjection,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}>
        <h3 className={`flex items-center gap-2 text-sm font-bold ${theme.textPrimary}`}>
          <History className="h-4 w-4" />
          <span>歷史領土邊界與投影尺度對照</span>
        </h3>
        <p className={`mt-1.5 text-xs leading-relaxed ${theme.textSecondary}`}>
          歷史課本常在麥卡托底圖上繪製古帝國版圖，導致高緯度的蒙古帝國或蘇聯顯得過度龐大。點選下列時期，疊加歷史疆界並切換等積投影比較！
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onSelectProjection(ProjectionId.Mercator)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              projectionId === ProjectionId.Mercator
                ? `${theme.accentBg} text-white border-transparent`
                : `${theme.panelBorder} ${theme.mutedSurfaceBg} ${theme.textPrimary}`
            }`}
          >
            傳統麥卡托圖
          </button>
          <button
            type="button"
            onClick={() => onSelectProjection(ProjectionId.Mollweide)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              projectionId === ProjectionId.Mollweide
                ? `${theme.accentBg} text-white border-transparent`
                : `${theme.panelBorder} ${theme.mutedSurfaceBg} ${theme.textPrimary}`
            }`}
          >
            莫爾威德等積還原
          </button>
          {activeHistory && (
            <button
              type="button"
              onClick={() => onSelectHistory(null)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium ${theme.panelBorder} ${theme.panelBg} ${theme.textMuted}`}
            >
              清除歷史圖層
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        {HISTORICAL_TERRITORIES.map((item) => {
          const isActive = activeHistory?.id === item.id;
          return (
            <div
              key={item.id}
              className={`rounded-xl border p-4 transition-colors ${
                isActive ? `${theme.accentSoftBg} ${theme.panelBorder}` : `${theme.panelBg} ${theme.panelBorder}`
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className={`text-[11px] font-semibold ${theme.accentText}`}>
                    {item.eraLabel}
                  </span>
                  <h4 className={`text-sm font-bold ${theme.textPrimary}`}>
                    {item.nameZh}
                  </h4>
                </div>
                <span className={`font-mono-tabular text-xs font-bold shrink-0 ${theme.textPrimary}`}>
                  約 {getTaiwanMultiple(item.officialAreaKm2)} 個台灣
                </span>
              </div>

              <p className={`mt-2 text-xs leading-relaxed ${theme.textSecondary}`}>
                {item.summary[theme.id]}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className={`font-mono-tabular text-[11px] ${theme.textMuted}`}>
                  面積：{formatArea(item.officialAreaKm2)}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectHistory(isActive ? null : item)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-slate-800 text-white'
                        : `${theme.accentBg} text-white ${theme.accentBgHover}`
                    }`}
                  >
                    {isActive ? '隱藏邊界' : '顯示疆界'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectHistory(item);
                      onMoveTaiwanToHistory(item);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary}`}
                  >
                    移台灣進去比大小
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------------- 3. Misconceptions & Quiz Panel ---------------------- */
interface MisconceptionsPanelProps {
  theme: AgeThemeConfig;
  activePresetId: string | null;
  onApplyPreset: (preset: MisconceptionPreset) => void;
}

export const MisconceptionsPanel: React.FC<MisconceptionsPanelProps> = ({
  theme,
  activePresetId,
  onApplyPreset,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const ageQuestions = QUIZ_QUESTIONS.filter((q) => q.ageStyle === theme.id);

  return (
    <div className="flex flex-col gap-4">
      <div className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}>
        <h3 className={`flex items-center gap-2 text-sm font-bold ${theme.textPrimary}`}>
          <Lightbulb className="h-4 w-4" />
          <span>五大地理認知誤區實驗</span>
        </h3>
        <p className={`mt-1 text-xs leading-relaxed ${theme.textSecondary}`}>
          點選任一迷思卡片，地圖將自動切換對應投影、搬移實驗國家與啟用變形圓或大圓航線，眼見為憑破解錯覺！
        </p>
      </div>

      <div className="space-y-2.5">
        {MISCONCEPTION_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              className={`w-full rounded-xl border p-4 text-left transition-all ${
                isActive ? `${theme.accentSoftBg} ${theme.panelBorder}` : `${theme.panelBg} ${theme.panelBorder} hover:opacity-95`
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`text-sm font-bold ${theme.textPrimary}`}>
                  {preset.titleZh}
                </span>
                <span className={`font-mono-tabular text-xs font-bold shrink-0 ${theme.accentText}`}>
                  {preset.statValue}
                </span>
              </div>
              <p className={`mt-1 text-xs ${theme.textMuted}`}>
                常見誤解：{preset.mythStatement}
              </p>
              <p className={`mt-1.5 text-xs font-semibold ${theme.textPrimary}`}>
                事實：{preset.truthHeadline}
              </p>
              {isActive && (
                <p className={`mt-2 border-t pt-2 text-xs leading-relaxed ${theme.panelBorder} ${theme.textSecondary}`}>
                  {preset.explanation[theme.id]}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Age-Matched Interactive Quiz */}
      <div className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}>
        <h4 className={`flex items-center gap-1.5 text-sm font-bold ${theme.textPrimary}`}>
          <Sparkles className="h-4 w-4" />
          <span>隨堂概念檢測（{theme.shortLabel}）</span>
        </h4>

        <div className="mt-3 space-y-4">
          {ageQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} className={`border-t pt-3 first:border-t-0 first:pt-0 ${theme.panelBorder}`}>
                <p className={`text-xs font-semibold leading-relaxed ${theme.textPrimary}`}>
                  {idx + 1}. {q.question}
                </p>
                <div className="mt-2 space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const selectedThis = chosen === optIdx;
                    const rightOpt = optIdx === q.correctIndex;
                    let btnStyle = `${theme.panelBorder} ${theme.mutedSurfaceBg} ${theme.textPrimary}`;
                    if (isAnswered) {
                      if (rightOpt) {
                        btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                      } else if (selectedThis) {
                        btnStyle = 'border-red-500 bg-red-50 text-red-900';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${btnStyle}`}
                      >
                        <span>{opt}</span>
                        {isAnswered && rightOpt && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
                {isAnswered && (
                  <p className={`mt-2 text-xs leading-relaxed ${isCorrect ? 'text-emerald-700' : 'text-amber-800'}`}>
                    {isCorrect ? '✓ 答對了！' : '再想一下：'}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
