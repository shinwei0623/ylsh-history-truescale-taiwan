import React from 'react';
import { Compass, RotateCw } from 'lucide-react';
import { AgeThemeConfig } from '../data/themes';
import { CountryInfo, LatLon, ProjectionId } from '../types';
import {
  DistortionMetrics,
  PROJECTION_LIST,
  TAIWAN_AREA_KM2,
  getLatitudeZoneLabel,
} from '../utils/cartography';
import { AgeCompanionGraphic } from './AgeCharacters';

interface ScaleTelemetryPanelProps {
  theme: AgeThemeConfig;
  projectionId: ProjectionId;
  taiwanPos: LatLon;
  taiwanBearing: number;
  onTaiwanPosChange: (pos: LatLon) => void;
  onBearingChange: (deg: number) => void;
  metrics: DistortionMetrics;
  countryUnderneath: CountryInfo | null;
  rawCountryNameUnderneath: string | null;
}

const QUICK_DESTINATIONS: Array<{ label: string; pos: LatLon }> = [
  { label: '赤道 0°', pos: { lon: 18.0, lat: 0.0 } },
  { label: '台灣原位', pos: { lon: 120.96, lat: 23.7 } },
  { label: '瑞士 47°N', pos: { lon: 8.23, lat: 46.82 } },
  { label: '英國 55°N', pos: { lon: -3.4, lat: 54.5 } },
  { label: '冰島 65°N', pos: { lon: -19.0, lat: 64.96 } },
  { label: '格陵蘭 72°N', pos: { lon: -42.6, lat: 71.7 } },
];

export const ScaleTelemetryPanel: React.FC<ScaleTelemetryPanelProps> = ({
  theme,
  projectionId,
  taiwanPos,
  taiwanBearing,
  onTaiwanPosChange,
  onBearingChange,
  metrics,
  countryUnderneath,
  rawCountryNameUnderneath,
}) => {
  const activeProjMeta = PROJECTION_LIST.find((p) => p.id === projectionId)!;
  const zoneLabel = getLatitudeZoneLabel(taiwanPos.lat);

  const taiwanRatioPercent = countryUnderneath
    ? (TAIWAN_AREA_KM2 / countryUnderneath.areaKm2) * 100
    : null;
  const countryInTaiwans = countryUnderneath
    ? countryUnderneath.areaKm2 / TAIWAN_AREA_KM2
    : null;

  return (
    <div className="flex flex-col gap-4">
      {/* Primary Multiplier Hero Card (Inspired by @dotbydotlab screenshot) */}
      <div
        className={`rounded-xl border p-5 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}
      >
        <p className={`text-sm font-semibold ${theme.textSecondary}`}>
          台灣在地圖上看起來
        </p>

        <div className="mt-1 flex items-baseline gap-3">
          <span className={`font-mono-tabular text-5xl font-bold tracking-tight ${theme.accentText}`}>
            × {metrics.activeVisualMultiplier.toFixed(1)}
          </span>
          <span className={`text-xs font-medium ${theme.textMuted}`}>
            （相較 23.7°N 原位視面積）
          </span>
        </div>

        <p className={`mt-2 text-sm font-medium ${theme.textPrimary}`}>
          實際面積：<span className="font-mono-tabular font-bold">36,197 km²</span>（約 3.6 萬 km² · 永遠不變）
        </p>

        <div className={`mt-3 border-t pt-3 ${theme.panelBorder}`}>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className={`block ${theme.textMuted}`}>目前投影面積膨脹率</span>
              <span className={`mt-0.5 block font-mono-tabular text-base font-bold ${theme.textPrimary}`}>
                {(metrics.projectionAreaRatioVsEquator * 100).toFixed(0)}%
              </span>
              <span className={`text-[11px] ${theme.textMuted}`}>
                {activeProjMeta.preservesArea
                  ? '等積投影：零面積失真'
                  : `線性比例尺 ${metrics.mercatorLinearFactor.toFixed(2)}×`}
              </span>
            </div>
            <div>
              <span className={`block ${theme.textMuted}`}>螢幕等效視覺面積</span>
              <span className={`mt-0.5 block font-mono-tabular text-base font-bold ${theme.textPrimary}`}>
                {(metrics.apparentAreaKm2 / 10000).toFixed(1)} 萬 km²
              </span>
              <span className={`text-[11px] ${theme.textMuted}`}>{zoneLabel}</span>
            </div>
          </div>
        </div>

        <div className={`mt-4 rounded-lg px-3 py-2.5 text-xs leading-relaxed ${theme.mutedSurfaceBg} ${theme.textPrimary}`}>
          「台灣一直沒有變，是地圖投影讓我們產生錯覺。」— {theme.heroCaption}
        </div>
      </div>

      {/* Country Underneath Live Comparison */}
      <div
        className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className={`text-sm font-bold ${theme.textPrimary}`}>
            下方重疊地區實際對照
          </h3>
          <span className={`text-xs font-medium ${theme.textMuted}`}>
            {countryUnderneath
              ? `${countryUnderneath.nameZh} · ${countryUnderneath.region}`
              : rawCountryNameUnderneath || '海洋區域'}
          </span>
        </div>

        {countryUnderneath && taiwanRatioPercent !== null && countryInTaiwans !== null ? (
          <div className="mt-3 space-y-2.5">
            <div className="flex items-baseline justify-between text-xs">
              <span className={theme.textSecondary}>
                真實面積：<strong className="font-mono-tabular">{(countryUnderneath.areaKm2 / 10000).toFixed(1)} 萬 km²</strong>
              </span>
              <span className={`font-mono-tabular font-bold ${theme.accentText}`}>
                約 {countryInTaiwans.toFixed(1)} 個台灣
              </span>
            </div>

            {/* Dual Area Ratio Visual Bar */}
            <div className="space-y-1">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${theme.accentBg}`}
                  style={{ width: `${Math.min(100, Math.max(2, taiwanRatioPercent))}%` }}
                />
              </div>
              <div className={`flex justify-between text-[11px] ${theme.textMuted}`}>
                <span>台灣佔該國面積比例</span>
                <span className="font-mono-tabular font-semibold">
                  {taiwanRatioPercent.toFixed(taiwanRatioPercent < 1 ? 2 : 1)}%
                </span>
              </div>
            </div>

            <p className={`text-xs leading-relaxed ${theme.textSecondary}`}>
              {countryUnderneath.facts[theme.id]}
            </p>
          </div>
        ) : (
          <p className={`mt-2 text-xs leading-relaxed ${theme.textMuted}`}>
            目前台灣中心位於{rawCountryNameUnderneath ? `「${rawCountryNameUnderneath}」` : '海洋區域'}。拖曳台灣到任何陸地國家上空（如格陵蘭、英國、日本、瑞士或非洲），即可即時計算雙邊真實面積百分比。
          </p>
        )}
      </div>

      {/* Lat / Lon / Bearing Interactive Sliders */}
      <div
        className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}
      >
        <div className="flex items-center justify-between">
          <h3 className={`flex items-center gap-1.5 text-sm font-bold ${theme.textPrimary}`}>
            <Compass className="h-4 w-4" />
            <span>座標與角度微調</span>
          </h3>
          <span className={`font-mono-tabular text-xs ${theme.textMuted}`}>
            {taiwanPos.lat.toFixed(1)}°, {taiwanPos.lon.toFixed(1)}°
          </span>
        </div>

        <div className="mt-3 space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label htmlFor="lat-slider" className={theme.textSecondary}>
                緯度 Latitude（影響麥卡托放大關鍵）
              </label>
              <span className={`font-mono-tabular font-semibold ${theme.textPrimary}`}>
                {taiwanPos.lat >= 0 ? `${taiwanPos.lat.toFixed(1)}° N` : `${Math.abs(taiwanPos.lat).toFixed(1)}° S`}
              </span>
            </div>
            <input
              id="lat-slider"
              type="range"
              min={-80}
              max={80}
              step={0.5}
              value={taiwanPos.lat}
              onChange={(e) =>
                onTaiwanPosChange({ ...taiwanPos, lat: parseFloat(e.target.value) })
              }
              style={{ background: theme.sliderTrackBg }}
              className={`carto-slider w-full ${theme.sliderThumbClass}`}
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label htmlFor="lon-slider" className={theme.textSecondary}>
                經度 Longitude
              </label>
              <span className={`font-mono-tabular font-semibold ${theme.textPrimary}`}>
                {taiwanPos.lon >= 0 ? `${taiwanPos.lon.toFixed(1)}° E` : `${Math.abs(taiwanPos.lon).toFixed(1)}° W`}
              </span>
            </div>
            <input
              id="lon-slider"
              type="range"
              min={-179}
              max={179}
              step={1}
              value={taiwanPos.lon}
              onChange={(e) =>
                onTaiwanPosChange({ ...taiwanPos, lon: parseFloat(e.target.value) })
              }
              style={{ background: theme.sliderTrackBg }}
              className={`carto-slider w-full ${theme.sliderThumbClass}`}
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label htmlFor="bearing-slider" className={`flex items-center gap-1 ${theme.textSecondary}`}>
                <RotateCw className="h-3 w-3" />
                <span>旋轉台灣方向（方便疊合細長國土）</span>
              </label>
              <span className={`font-mono-tabular font-semibold ${theme.textPrimary}`}>
                {taiwanBearing}°
              </span>
            </div>
            <input
              id="bearing-slider"
              type="range"
              min={0}
              max={360}
              step={5}
              value={taiwanBearing}
              onChange={(e) => onBearingChange(parseInt(e.target.value, 10))}
              style={{ background: theme.sliderTrackBg }}
              className={`carto-slider w-full ${theme.sliderThumbClass}`}
            />
          </div>
        </div>

        {/* Quick Destination Buttons */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_DESTINATIONS.map((dest) => (
            <button
              key={dest.label}
              type="button"
              onClick={() => onTaiwanPosChange(dest.pos)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${theme.panelBorder} ${theme.mutedSurfaceBg} ${theme.textPrimary} hover:opacity-80`}
            >
              {dest.label}
            </button>
          ))}
        </div>
      </div>

      {/* Age-Tailored Companion Card */}
      <div className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}>
        <AgeCompanionGraphic ageStyle={theme.id} multiplier={metrics.activeVisualMultiplier} />
      </div>
    </div>
  );
};
