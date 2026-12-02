import React, { useMemo } from 'react';
import { AgeThemeConfig } from '../data/themes';
import { LatLon, ProjectionId } from '../types';
import {
  PROJECTION_LIST,
  computeDistortionMetrics,
  createProjection,
} from '../utils/cartography';

interface ProjectionBarChartProps {
  theme: AgeThemeConfig;
  activeProjection: ProjectionId;
  onSelectProjection: (id: ProjectionId) => void;
  taiwanPos: LatLon;
}

export const ProjectionBarChart: React.FC<ProjectionBarChartProps> = ({
  theme,
  activeProjection,
  onSelectProjection,
  taiwanPos,
}) => {
  const comparisons = useMemo(() => {
    return PROJECTION_LIST.map((meta) => {
      const proj = createProjection(meta.id, 960, 540);
      const m = computeDistortionMetrics(meta.id, taiwanPos.lat, taiwanPos.lon, proj);
      return {
        meta,
        multiplier: m.activeVisualMultiplier,
        ratioVsEquatorPct: m.projectionAreaRatioVsEquator * 100,
      };
    });
  }, [taiwanPos.lat, taiwanPos.lon]);

  const maxMult = Math.max(2, ...comparisons.map((c) => c.multiplier));
  const activeMeta = PROJECTION_LIST.find((p) => p.id === activeProjection)!;

  return (
    <div className={`rounded-xl border p-4 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className={`text-sm font-bold ${theme.textPrimary}`}>
            相同緯度（{Math.abs(taiwanPos.lat).toFixed(1)}° {taiwanPos.lat >= 0 ? 'N' : 'S'}）不同投影法之台灣視覺面積倍率對照
          </h3>
          <p className={`mt-0.5 text-xs ${theme.textMuted}`}>
            點選任一投影法即可立即切換比較：{activeMeta.nameZh}（{activeMeta.category}）— {activeMeta.shortNote}
          </p>
        </div>
        <span className={`font-mono-tabular text-xs font-semibold ${theme.accentText}`}>
          真實面積恆為 36,197 km²
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {comparisons.map(({ meta, multiplier, ratioVsEquatorPct }) => {
          const isActive = meta.id === activeProjection;
          const barPct = Math.min(100, Math.max(8, (multiplier / maxMult) * 100));
          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => onSelectProjection(meta.id)}
              className={`rounded-lg border p-2.5 text-left transition-all ${
                isActive
                  ? `${theme.accentSoftBg} ${theme.panelBorder}`
                  : `${theme.mutedSurfaceBg} ${theme.panelBorder} hover:opacity-90`
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className={`text-xs font-bold truncate ${theme.textPrimary}`}>
                  {meta.nameZh}
                </span>
                <span className={`font-mono-tabular text-xs font-bold shrink-0 ${isActive ? theme.accentText : theme.textPrimary}`}>
                  × {multiplier.toFixed(2)}
                </span>
              </div>

              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    meta.preservesArea ? 'bg-emerald-600' : theme.accentBg
                  }`}
                  style={{ width: `${barPct}%` }}
                />
              </div>

              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className={theme.textMuted}>{meta.preservesArea ? '等積真實' : '面積失真'}</span>
                <span className={`font-mono-tabular ${theme.textMuted}`}>
                  赤道比 {ratioVsEquatorPct.toFixed(0)}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
