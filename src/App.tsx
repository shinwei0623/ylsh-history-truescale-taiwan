import React, { useMemo, useState } from 'react';
import { geoArea, geoContains } from 'd3-geo';
import {
  CircleDot,
  Download,
  Globe2,
  Grid,
  Navigation,
  RotateCcw,
} from 'lucide-react';
import {
  AgeStyle,
  HistoricalTerritory,
  LatLon,
  MisconceptionPreset,
  ProjectionId,
  WorkspaceMode,
} from './types';
import { AGE_THEMES } from './data/themes';
import { COUNTRY_LOOKUP_BY_ID, resolveCountryZhName } from './data/countries';
import { HISTORICAL_TERRITORIES } from './data/historicalBorders';
import {
  PROJECTION_LIST,
  TAIWAN_AREA_KM2,
  TAIWAN_CENTER,
  computeDistortionMetrics,
  createProjection,
} from './utils/cartography';
import { WORLD_FEATURES, WorldMapStage } from './components/WorldMapStage';
import { ScaleTelemetryPanel } from './components/ScaleTelemetryPanel';
import {
  ComparePanel,
  HistoryPanel,
  MisconceptionsPanel,
} from './components/WorkspaceSubPanels';
import { ProjectionBarChart } from './components/ProjectionBarChart';
import { downloadGitHubSourceZip } from './utils/zipExport';

const WORKSPACE_TABS: Array<{ id: WorkspaceMode; label: string }> = [
  { id: WorkspaceMode.Simple, label: '極簡體驗' },
  { id: WorkspaceMode.Explore, label: '自由拖曳探索' },
  { id: WorkspaceMode.Compare, label: '雙國重疊對比' },
  { id: WorkspaceMode.History, label: '歷史疆域對照' },
  { id: WorkspaceMode.Misconceptions, label: '地理迷思實驗' },
];

export default function App() {
  const [ageStyle, setAgeStyle] = useState<AgeStyle>(AgeStyle.Junior);
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>(WorkspaceMode.Explore);
  const [projectionId, setProjectionId] = useState<ProjectionId>(ProjectionId.Mercator);

  const [taiwanPos, setTaiwanPos] = useState<LatLon>({
    lon: TAIWAN_CENTER[0],
    lat: TAIWAN_CENTER[1],
  });
  const [taiwanBearing, setTaiwanBearing] = useState<number>(0);

  // Dual-country compare state
  const [compareCountryId, setCompareCountryId] = useState<string>('304'); // Greenland default
  const [comparePos, setComparePos] = useState<LatLon>({ lon: -42.6, lat: 71.7 });

  // Map overlay layers
  const [showGraticule, setShowGraticule] = useState<boolean>(true);
  const [showTissot, setShowTissot] = useState<boolean>(false);
  const [showGreatCircle, setShowGreatCircle] = useState<boolean>(false);

  // Historical overlay state
  const [activeHistory, setActiveHistory] = useState<HistoricalTerritory | null>(null);

  // Active misconception preset
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const theme = AGE_THEMES[ageStyle];

  // Active projection for real-time mathematical telemetry
  const activeProjectionObj = useMemo(
    () => createProjection(projectionId, 960, 540),
    [projectionId]
  );

  const metrics = useMemo(
    () =>
      computeDistortionMetrics(
        projectionId,
        taiwanPos.lat,
        taiwanPos.lon,
        activeProjectionObj
      ),
    [projectionId, taiwanPos.lat, taiwanPos.lon, activeProjectionObj]
  );

  // Automatically detect which country Taiwan is currently sitting over
  const underneathInfo = useMemo(() => {
    const match = WORLD_FEATURES.find((f) => {
      try {
        return geoContains(f, [taiwanPos.lon, taiwanPos.lat]);
      } catch {
        return false;
      }
    });
    if (!match) return { info: null, rawName: null, zhName: null, areaKm2: null };
    const id = String(match.id ?? '');
    const curated = COUNTRY_LOOKUP_BY_ID[id] ?? null;
    const rawName = match.properties?.name ?? null;
    const zhName = resolveCountryZhName(id, rawName);
    const computedAreaKm2 = curated
      ? curated.areaKm2
      : Math.round((geoArea(match) / (4 * Math.PI)) * 510072000);
    return {
      info: curated,
      rawName,
      zhName,
      areaKm2: computedAreaKm2 > 0 ? computedAreaKm2 : null,
    };
  }, [taiwanPos.lon, taiwanPos.lat]);

  const handleResetTaiwan = () => {
    setTaiwanPos({ lon: TAIWAN_CENTER[0], lat: TAIWAN_CENTER[1] });
    setTaiwanBearing(0);
    setActivePresetId(null);
  };

  const handleSelectMode = (mode: WorkspaceMode) => {
    setWorkspaceMode(mode);
    if (mode === WorkspaceMode.Simple) {
      setProjectionId(ProjectionId.Mercator);
    } else if (mode === WorkspaceMode.History && !activeHistory) {
      setActiveHistory(HISTORICAL_TERRITORIES[0]);
    }
  };

  const handleSelectCompareCountry = (id: string) => {
    setCompareCountryId(id);
    const meta = COUNTRY_LOOKUP_BY_ID[id];
    if (meta) {
      setComparePos({ lon: meta.center[0], lat: meta.center[1] });
    }
  };

  const handleSnapBothToEquator = () => {
    setTaiwanPos({ lon: 25, lat: 0 });
    setComparePos({ lon: 15, lat: 0 });
    setTaiwanBearing(0);
  };

  const handleOverlapTaiwanOnCompare = () => {
    setTaiwanPos({ ...comparePos });
  };

  const handleApplyMisconception = (preset: MisconceptionPreset) => {
    setActivePresetId(preset.id);
    setProjectionId(preset.targetProjection);
    setTaiwanPos(preset.taiwanPos);
    setTaiwanBearing(0);
    setShowTissot(Boolean(preset.showTissot));
    setShowGreatCircle(Boolean(preset.showGreatCircle));
    if (preset.compareCountryId && preset.comparePos) {
      setCompareCountryId(preset.compareCountryId);
      setComparePos(preset.comparePos);
    }
  };

  const isSimpleMode = workspaceMode === WorkspaceMode.Simple;

  const simpleCountrySummary = useMemo(() => {
    if (!underneathInfo.zhName || !underneathInfo.areaKm2) return null;
    const ratio = underneathInfo.areaKm2 / TAIWAN_AREA_KM2;
    const ratioText = ratio >= 100 ? Math.round(ratio).toLocaleString('zh-TW') : ratio.toFixed(1);
    return `目前位於：${underneathInfo.zhName}（真實面積約 ${ratioText} 個台灣）`;
  }, [underneathInfo]);

  const showCompareLayer =
    workspaceMode === WorkspaceMode.Compare ||
    (workspaceMode === WorkspaceMode.Misconceptions &&
      Boolean(
        activePresetId &&
          ['greenland-vs-africa', 'russia-vs-africa', 'taiwan-vs-europe', 'nordic-vs-japan'].includes(
            activePresetId
          )
      ));

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme.pageBgClass}`}>
      {/* Strict 3-Zone Top Navigation Bar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${theme.headerBg} ${theme.headerBorder}`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Single-Line Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleResetTaiwan();
            }}
            className={`text-lg whitespace-nowrap shrink-0 ${theme.fontHeadingClass} ${theme.textPrimary}`}
          >
            TrueScale Taiwan
          </a>

          {/* Zone 2: 4 Single-Line Workspace Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {WORKSPACE_TABS.map((tab) => {
              const active = workspaceMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectMode(tab.id)}
                  className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? `border-current font-bold ${theme.accentText}`
                      : `border-transparent ${theme.textSecondary} hover:opacity-80`
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetTaiwan}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 ${theme.accentBg} ${theme.accentBgHover}`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>回到台灣原位</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        {/* Mobile Navigation Fallback */}
        <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
          {WORKSPACE_TABS.map((tab) => {
            const active = workspaceMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectMode(tab.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? `${theme.accentBg} border-transparent text-white`
                    : `${theme.panelBg} ${theme.panelBorder} ${theme.textSecondary}`
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {!isSimpleMode && (
          <>
            {/* Workspace Toolbar: Age Visual Style Switcher */}
            <section
              aria-label="教學風格與投影設定"
              className={`mb-5 flex flex-col gap-3 rounded-xl border p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between ${theme.panelBg} ${theme.panelBorder}`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <h1 className={`text-base sm:text-lg ${theme.fontHeadingClass} ${theme.textPrimary}`}>
                    台灣真實比例尺與地圖投影互動實驗室
                  </h1>
                  <p className={`text-xs ${theme.textMuted}`}>{theme.subtitle}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="選擇美術風格與學齡深度"
                  className={`inline-flex items-center gap-1 rounded-lg border p-1 ${theme.mutedSurfaceBg} ${theme.panelBorder}`}
                >
                  {Object.values(AGE_THEMES).map((cfg) => {
                    const selected = ageStyle === cfg.id;
                    return (
                      <button
                        key={cfg.id}
                        type="button"
                        onClick={() => setAgeStyle(cfg.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? `${theme.accentBg} text-white shadow-sm`
                            : `${theme.textSecondary} hover:opacity-80`
                        }`}
                      >
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Projection & Cartographic Layers Toolbar */}
            <div
              className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 ${theme.panelBg} ${theme.panelBorder}`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`mr-1 inline-flex items-center gap-1 text-xs font-semibold ${theme.textSecondary}`}>
                  <Globe2 className="h-3.5 w-3.5" />
                  <span>投影演算法：</span>
                </span>
                {PROJECTION_LIST.map((p) => {
                  const active = projectionId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProjectionId(p.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? `${theme.accentBg} border-transparent text-white`
                          : `${theme.mutedSurfaceBg} ${theme.panelBorder} ${theme.textPrimary} hover:opacity-80`
                      }`}
                    >
                      {p.nameZh}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGraticule((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showGraticule
                      ? `${theme.accentSoftBg} ${theme.panelBorder} ${theme.accentText} font-semibold`
                      : `${theme.mutedSurfaceBg} ${theme.panelBorder} ${theme.textSecondary}`
                  }`}
                >
                  <Grid className="h-3.5 w-3.5" />
                  <span>經緯格線</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowTissot((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showTissot
                      ? `${theme.accentSoftBg} ${theme.panelBorder} ${theme.accentText} font-semibold`
                      : `${theme.mutedSurfaceBg} ${theme.panelBorder} ${theme.textSecondary}`
                  }`}
                >
                  <CircleDot className="h-3.5 w-3.5" />
                  <span>底索變形圓</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGreatCircle((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showGreatCircle
                      ? `${theme.accentSoftBg} ${theme.panelBorder} ${theme.accentText} font-semibold`
                      : `${theme.mutedSurfaceBg} ${theme.panelBorder} ${theme.textSecondary}`
                  }`}
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>大圓航線</span>
                </button>
              </div>
            </div>
          </>
        )}

        {isSimpleMode ? (
          /* Pure Simple Mode: Full-Width World Map + Country Borders + Magnifying Taiwan */
          <div className="w-full">
            <WorldMapStage
              theme={theme}
              projectionId={ProjectionId.Mercator}
              taiwanPos={taiwanPos}
              taiwanBearing={0}
              onTaiwanPosChange={setTaiwanPos}
              compareCountryId={null}
              comparePos={comparePos}
              onComparePosChange={setComparePos}
              showCompareLayer={false}
              showGraticule={false}
              showTissot={false}
              showGreatCircle={false}
              activeHistory={null}
              visualMultiplier={metrics.activeVisualMultiplier}
              distortionPercent={metrics.distortionPercent}
              simpleMode
              simpleCountrySummary={simpleCountrySummary}
            />
          </div>
        ) : (
          /* Full Two-Zone Sandbox Layout */
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
            <div className="flex flex-col gap-5 min-w-0">
              <WorldMapStage
                theme={theme}
                projectionId={projectionId}
                taiwanPos={taiwanPos}
                taiwanBearing={taiwanBearing}
                onTaiwanPosChange={setTaiwanPos}
                compareCountryId={compareCountryId}
                comparePos={comparePos}
                onComparePosChange={setComparePos}
                showCompareLayer={showCompareLayer}
                showGraticule={showGraticule}
                showTissot={showTissot}
                showGreatCircle={showGreatCircle}
                activeHistory={
                  workspaceMode === WorkspaceMode.History ? activeHistory : null
                }
                visualMultiplier={metrics.activeVisualMultiplier}
                distortionPercent={metrics.distortionPercent}
              />

              <ProjectionBarChart
                theme={theme}
                activeProjection={projectionId}
                onSelectProjection={setProjectionId}
                taiwanPos={taiwanPos}
              />
            </div>

            {/* Right Control & Concept Deck */}
            <aside className="flex flex-col gap-4">
              {workspaceMode !== WorkspaceMode.Explore && (
                <div
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 ${theme.panelBorder} ${theme.panelBg} shadow-sm`}
                >
                  <div>
                    <span className={`block text-[11px] font-medium ${theme.textMuted}`}>
                      台灣目前視覺倍率（{taiwanPos.lat.toFixed(1)}°）
                    </span>
                    <span className={`font-mono-tabular text-2xl font-bold ${theme.accentText}`}>
                      × {metrics.activeVisualMultiplier.toFixed(1)}
                    </span>
                  </div>
                  <div className="text-right text-xs">
                    <span className={`block font-semibold ${theme.textPrimary}`}>
                      實際 3.6 萬 km²
                    </span>
                    <span className={theme.textMuted}>
                      膨脹率 {(metrics.projectionAreaRatioVsEquator * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              )}

              {workspaceMode === WorkspaceMode.Explore && (
                <ScaleTelemetryPanel
                  theme={theme}
                  projectionId={projectionId}
                  taiwanPos={taiwanPos}
                  taiwanBearing={taiwanBearing}
                  onTaiwanPosChange={setTaiwanPos}
                  onBearingChange={setTaiwanBearing}
                  metrics={metrics}
                  countryUnderneath={underneathInfo.info}
                  rawCountryNameUnderneath={underneathInfo.zhName ?? underneathInfo.rawName}
                />
              )}

              {workspaceMode === WorkspaceMode.Compare && (
                <ComparePanel
                  theme={theme}
                  compareCountryId={compareCountryId}
                  onSelectCompareCountry={handleSelectCompareCountry}
                  onSnapBothToEquator={handleSnapBothToEquator}
                  onOverlapTaiwanOnCompare={handleOverlapTaiwanOnCompare}
                  comparePos={comparePos}
                />
              )}

              {workspaceMode === WorkspaceMode.History && (
                <HistoryPanel
                  theme={theme}
                  activeHistory={activeHistory}
                  onSelectHistory={setActiveHistory}
                  onMoveTaiwanToHistory={(item) =>
                    setTaiwanPos({ lon: item.center[0], lat: item.center[1] })
                  }
                  projectionId={projectionId}
                  onSelectProjection={setProjectionId}
                />
              )}

              {workspaceMode === WorkspaceMode.Misconceptions && (
                <MisconceptionsPanel
                  theme={theme}
                  activePresetId={activePresetId}
                  onApplyPreset={handleApplyMisconception}
                />
              )}
            </aside>
          </div>
        )}
      </main>

      <footer className={`mx-auto mt-4 flex max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t px-4 py-4 text-xs sm:px-6 ${theme.panelBorder} ${theme.textMuted}`}>
        <span>TrueScale Taiwan · Apache-2.0 Open Source · Natural Earth & d3-geo</span>
        <button
          type="button"
          onClick={() => downloadGitHubSourceZip()}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
        >
          <Download className="h-3.5 w-3.5" />
          <span>下載 GitHub 公開發佈原始碼 (.zip)</span>
        </button>
      </footer>
    </div>
  );
}
