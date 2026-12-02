import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  geoGraticule10,
  geoPath,
  geoContains,
  type GeoProjection,
} from 'd3-geo';
import { feature } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import world50m from 'world-atlas/countries-50m.json';
import { ZoomIn, ZoomOut, RotateCcw, Crosshair } from 'lucide-react';
import {
  AgeStyle,
  HistoricalTerritory,
  LatLon,
  ProjectionId,
} from '../types';
import { AgeThemeConfig } from '../data/themes';
import { COUNTRY_LOOKUP_BY_ID } from '../data/countries';
import {
  TAIWAN_CENTER,
  buildTissotCircles,
  createProjection,
  formatLatLon,
  rotateGeoJsonFeature,
} from '../utils/cartography';
import { CompassRoseWatermark } from './AgeCharacters';

const MAP_WIDTH = 960;
const MAP_HEIGHT = 540;

// Extract world countries once at module load
const WORLD_COLLECTION = feature(
  world50m as unknown as Parameters<typeof feature>[0],
  (world50m as unknown as { objects: { countries: Parameters<typeof feature>[1] } }).objects.countries
) as unknown as FeatureCollection<Geometry, { name?: string }>;

export const WORLD_FEATURES = WORLD_COLLECTION.features;
export const TAIWAN_BASE_FEATURE =
  WORLD_FEATURES.find((f) => String(f.id) === '158') ?? WORLD_FEATURES[0];

const TISSOT_CIRCLES = buildTissotCircles();

// Great circle route: Taipei [121.56, 25.03] to New York [-74.0, 40.71]
const GREAT_CIRCLE_FEATURE: Feature<Geometry> = {
  type: 'Feature',
  properties: { name: 'Taipei to New York Great Circle' },
  geometry: {
    type: 'LineString',
    coordinates: [
      [121.56, 25.03],
      [-74.0, 40.71],
    ],
  },
};

interface WorldMapStageProps {
  theme: AgeThemeConfig;
  projectionId: ProjectionId;
  taiwanPos: LatLon;
  taiwanBearing: number;
  onTaiwanPosChange: (pos: LatLon) => void;
  compareCountryId: string | null;
  comparePos: LatLon;
  onComparePosChange: (pos: LatLon) => void;
  showCompareLayer: boolean;
  showGraticule: boolean;
  showTissot: boolean;
  showGreatCircle: boolean;
  activeHistory: HistoricalTerritory | null;
  onHoveredCountryChange?: (countryId: string | null, rawName: string | null) => void;
  visualMultiplier: number;
  distortionPercent: number;
  simpleMode?: boolean;
  simpleCountrySummary?: string | null;
}

export const WorldMapStage: React.FC<WorldMapStageProps> = ({
  theme,
  projectionId,
  taiwanPos,
  taiwanBearing,
  onTaiwanPosChange,
  compareCountryId,
  comparePos,
  onComparePosChange,
  showCompareLayer,
  showGraticule,
  showTissot,
  showGreatCircle,
  activeHistory,
  onHoveredCountryChange,
  visualMultiplier,
  simpleMode = false,
  simpleCountrySummary = null,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<[number, number]>([0, 0]);
  const [globeRotate, setGlobeRotate] = useState<[number, number, number]>([-121, -24, 0]);
  const [cursorGeo, setCursorGeo] = useState<LatLon | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (projectionId === ProjectionId.Orthographic) {
      setGlobeRotate([-taiwanPos.lon, -taiwanPos.lat, 0]);
    }
  }, [projectionId]);

  const dragRef = useRef<{
    target: 'taiwan' | 'compare' | 'pan' | 'globe' | null;
    startClientX: number;
    startClientY: number;
    startPan: [number, number];
    startGlobe: [number, number, number];
    moved: boolean;
  }>({
    target: null,
    startClientX: 0,
    startClientY: 0,
    startPan: [0, 0],
    startGlobe: [-121, -24, 0],
    moved: false,
  });

  // Projection instance
  const projection: GeoProjection = useMemo(
    () => createProjection(projectionId, MAP_WIDTH, MAP_HEIGHT, globeRotate),
    [projectionId, globeRotate]
  );

  const pathGen = useMemo(() => geoPath(projection), [projection]);

  // Sphere outline + graticule
  const spherePath = useMemo(() => pathGen({ type: 'Sphere' }) || '', [pathGen]);
  const graticulePath = useMemo(() => pathGen(geoGraticule10()) || '', [pathGen]);

  // Key reference parallels: Equator (0°), Tropics (±23.44°), Polar (±66.56°)
  const specialParallels = useMemo(() => {
    const makeParallel = (lat: number): Feature<Geometry> => ({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]),
      },
    });
    return {
      equator: pathGen(makeParallel(0)) || '',
      tropicN: pathGen(makeParallel(23.44)) || '',
      tropicS: pathGen(makeParallel(-23.44)) || '',
      arctic: pathGen(makeParallel(66.56)) || '',
    };
  }, [pathGen]);

  // Static world countries paths
  const countryPaths = useMemo(
    () =>
      WORLD_FEATURES.map((feat, idx) => ({
        key: `${String(feat.id ?? 'country')}-${idx}`,
        id: String(feat.id ?? ''),
        name: feat.properties?.name ?? '',
        d: pathGen(feat) || '',
      })),
    [pathGen]
  );

  // Tissot circles paths
  const tissotPaths = useMemo(() => {
    if (!showTissot) return [];
    return TISSOT_CIRCLES.map((c, idx) => ({
      key: `tissot-${idx}`,
      d: pathGen(c) || '',
    }));
  }, [showTissot, pathGen]);

  // Great circle vs straight Mercator rhumb comparison
  const flightPaths = useMemo(() => {
    if (!showGreatCircle) return null;
    const gcD = pathGen(GREAT_CIRCLE_FEATURE) || '';
    const pStart = projection([121.56, 25.03]);
    const pEnd = projection([-74.0, 40.71]);
    return {
      greatCircle: gcD,
      pStart,
      pEnd,
    };
  }, [showGreatCircle, pathGen, projection]);

  // Historical territory path
  const historyPath = useMemo(() => {
    if (!activeHistory) return '';
    return pathGen(activeHistory.geojson) || '';
  }, [activeHistory, pathGen]);

  // Rotated Taiwan GeoJSON & SVG path
  const taiwanRotatedFeature = useMemo(
    () =>
      rotateGeoJsonFeature(
        TAIWAN_BASE_FEATURE,
        TAIWAN_CENTER[0],
        TAIWAN_CENTER[1],
        taiwanPos.lon,
        taiwanPos.lat,
        taiwanBearing
      ),
    [taiwanPos.lon, taiwanPos.lat, taiwanBearing]
  );

  const taiwanPath = useMemo(() => pathGen(taiwanRotatedFeature) || '', [pathGen, taiwanRotatedFeature]);
  const taiwanScreenCentroid = useMemo(
    () => projection([taiwanPos.lon, taiwanPos.lat]),
    [projection, taiwanPos.lon, taiwanPos.lat]
  );

  // Rotated comparison country GeoJSON & SVG path
  const compareBaseFeature = useMemo(() => {
    if (!compareCountryId) return null;
    return WORLD_FEATURES.find((f) => String(f.id) === compareCountryId) ?? null;
  }, [compareCountryId]);

  const compareMeta = compareCountryId ? COUNTRY_LOOKUP_BY_ID[compareCountryId] : null;

  const compareRotatedFeature = useMemo(() => {
    if (!showCompareLayer || !compareBaseFeature || !compareMeta) return null;
    return rotateGeoJsonFeature(
      compareBaseFeature,
      compareMeta.center[0],
      compareMeta.center[1],
      comparePos.lon,
      comparePos.lat,
      0
    );
  }, [showCompareLayer, compareBaseFeature, compareMeta, comparePos.lon, comparePos.lat]);

  const comparePath = useMemo(() => {
    if (!compareRotatedFeature) return '';
    return pathGen(compareRotatedFeature) || '';
  }, [pathGen, compareRotatedFeature]);

  const compareScreenCentroid = useMemo(() => {
    if (!showCompareLayer || !compareMeta) return null;
    return projection([comparePos.lon, comparePos.lat]);
  }, [showCompareLayer, compareMeta, projection, comparePos.lon, comparePos.lat]);

  // Convert client pointer event to unzoomed map SVG coordinates (0..MAP_WIDTH, 0..MAP_HEIGHT)
  const clientToMapCoords = useCallback(
    (clientX: number, clientY: number): [number, number] | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const viewX = ((clientX - rect.left) / rect.width) * MAP_WIDTH;
      const viewY = ((clientY - rect.top) / rect.height) * MAP_HEIGHT;
      // Invert zoom & pan transform: screen = pan + zoom * mapPt (around center)
      const cx = MAP_WIDTH / 2;
      const cy = MAP_HEIGHT / 2;
      const mapX = (viewX - cx - pan[0]) / zoom + cx;
      const mapY = (viewY - cy - pan[1]) / zoom + cy;
      return [mapX, mapY];
    },
    [pan, zoom]
  );

  const clientToGeo = useCallback(
    (clientX: number, clientY: number): LatLon | null => {
      const mapPt = clientToMapCoords(clientX, clientY);
      if (!mapPt || !projection.invert) return null;
      const inv = projection.invert(mapPt);
      if (!inv || Number.isNaN(inv[0]) || Number.isNaN(inv[1])) return null;
      const clampedLat = Math.max(-82, Math.min(82, inv[1]));
      const normLon = ((((inv[0] + 180) % 360) + 360) % 360) - 180;
      return { lon: normLon, lat: clampedLat };
    },
    [clientToMapCoords, projection]
  );

  // Detect underlying world country at given geo coordinate
  const detectCountryAt = useCallback(
    (geo: LatLon) => {
      if (!onHoveredCountryChange) return;
      const match = WORLD_FEATURES.find((f) => {
        try {
          return geoContains(f, [geo.lon, geo.lat]);
        } catch {
          return false;
        }
      });
      onHoveredCountryChange(match ? String(match.id ?? '') : null, match?.properties?.name ?? null);
    },
    [onHoveredCountryChange]
  );

  const handlePointerDown = (
    e: React.PointerEvent,
    target: 'taiwan' | 'compare' | 'background'
  ) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);

    const resolvedTarget =
      target === 'background'
        ? projectionId === ProjectionId.Orthographic
          ? 'globe'
          : 'pan'
        : target;

    dragRef.current = {
      target: resolvedTarget,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPan: [...pan],
      startGlobe: [...globeRotate],
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const geo = clientToGeo(e.clientX, e.clientY);
    if (geo) setCursorGeo(geo);

    const st = dragRef.current;
    if (!st.target) return;

    const dx = e.clientX - st.startClientX;
    const dy = e.clientY - st.startClientY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      st.moved = true;
    }

    if (st.target === 'taiwan' && geo) {
      onTaiwanPosChange(geo);
      detectCountryAt(geo);
    } else if (st.target === 'compare' && geo) {
      onComparePosChange(geo);
    } else if (st.target === 'globe') {
      const sensitivity = 0.28 / zoom;
      setGlobeRotate([
        st.startGlobe[0] + dx * sensitivity,
        Math.max(-85, Math.min(85, st.startGlobe[1] - dy * sensitivity)),
        0,
      ]);
    } else if (st.target === 'pan' && st.moved) {
      const svg = svgRef.current;
      const scaleX = svg ? MAP_WIDTH / svg.getBoundingClientRect().width : 1;
      const scaleY = svg ? MAP_HEIGHT / svg.getBoundingClientRect().height : 1;
      setPan([
        Math.max(-MAP_WIDTH * 0.45 * zoom, Math.min(MAP_WIDTH * 0.45 * zoom, st.startPan[0] + dx * scaleX)),
        Math.max(-MAP_HEIGHT * 0.45 * zoom, Math.min(MAP_HEIGHT * 0.45 * zoom, st.startPan[1] + dy * scaleY)),
      ]);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const st = dragRef.current;
    if (st.target === 'pan' || st.target === 'globe') {
      // Single click on map moves Taiwan directly there for instant exploration
      if (!st.moved) {
        const geo = clientToGeo(e.clientX, e.clientY);
        if (geo) {
          onTaiwanPosChange(geo);
          detectCountryAt(geo);
        }
      }
    }
    dragRef.current.target = null;
  };

  const handleZoomIn = () => setZoom((z) => Math.min(5.5, Number((z * 1.45).toFixed(2))));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z / 1.45).toFixed(2)));
      if (next === 1) setPan([0, 0]);
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan([0, 0]);
    if (projectionId === ProjectionId.Orthographic) {
      setGlobeRotate([-taiwanPos.lon, -taiwanPos.lat, 0]);
    }
  };

  const handleFocusTaiwan = () => {
    if (projectionId === ProjectionId.Orthographic) {
      setGlobeRotate([-taiwanPos.lon, -taiwanPos.lat, 0]);
      setZoom(1.4);
      setPan([0, 0]);
      return;
    }
    const pt = projection([taiwanPos.lon, taiwanPos.lat]);
    if (!pt) return;
    const targetZoom = 2.8;
    const cx = MAP_WIDTH / 2;
    const cy = MAP_HEIGHT / 2;
    setZoom(targetZoom);
    setPan([(cx - pt[0]) * targetZoom, (cy - pt[1]) * targetZoom]);
  };

  const cursorFormatted = cursorGeo ? formatLatLon(cursorGeo.lat, cursorGeo.lon) : null;
  const twFormatted = formatLatLon(taiwanPos.lat, taiwanPos.lon);

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-xl border ${theme.panelBorder} ${theme.panelBg} shadow-sm`}
    >
      {/* Top Canvas Micro-Bar (hidden in Simple Mode for pure map focus) */}
      {!simpleMode && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs ${theme.panelBorder} ${theme.mutedSurfaceBg}`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className={`font-semibold ${theme.textPrimary}`}>
              互動世界測繪畫布
            </span>
            <span aria-hidden="true" className={theme.textMuted}>
              ·
            </span>
            <span className={theme.textSecondary}>
              拖曳橘色「台灣」或點擊任意國家即可即時換算面積比例
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleFocusTaiwan}
              title="縮放對準台灣目前位置"
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span>對準台灣</span>
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="放大地圖"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="縮小地圖"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              title="重設地圖視角"
              aria-label="重設地圖視角"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main SVG Cartographic Viewport */}
      <div className="relative aspect-[16/9] w-full select-none overflow-hidden">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="h-full w-full touch-none cursor-crosshair"
          onPointerDown={(e) => handlePointerDown(e, 'background')}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.target = null;
            setCursorGeo(null);
          }}
        >
          {/* Outer Canvas Backdrop */}
          <rect
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            fill={theme.id === AgeStyle.High ? '#E1D1B0' : theme.id === AgeStyle.Junior ? '#F1F5F9' : '#F6EFE2'}
          />

          <g
            transform={`translate(${MAP_WIDTH / 2 + pan[0]}, ${MAP_HEIGHT / 2 + pan[1]}) scale(${zoom}) translate(${-MAP_WIDTH / 2}, ${-MAP_HEIGHT / 2})`}
          >
            {/* Projection Ocean Sphere */}
            <path
              d={spherePath}
              fill={theme.mapOceanFill}
              stroke={theme.mapOceanStroke}
              strokeWidth={1.5 / zoom}
            />

            {/* Graticule Network */}
            {showGraticule && (
              <g pointerEvents="none">
                <path
                  d={graticulePath}
                  fill="none"
                  stroke={theme.mapGraticuleStroke}
                  strokeWidth={0.75 / zoom}
                />
                {/* Tropics & Polar Circle */}
                <path
                  d={specialParallels.tropicN}
                  fill="none"
                  stroke={theme.mapEquatorStroke}
                  strokeOpacity={0.38}
                  strokeDasharray={`${4 / zoom} ${4 / zoom}`}
                  strokeWidth={0.9 / zoom}
                />
                <path
                  d={specialParallels.tropicS}
                  fill="none"
                  stroke={theme.mapEquatorStroke}
                  strokeOpacity={0.38}
                  strokeDasharray={`${4 / zoom} ${4 / zoom}`}
                  strokeWidth={0.9 / zoom}
                />
                <path
                  d={specialParallels.arctic}
                  fill="none"
                  stroke={theme.mapEquatorStroke}
                  strokeOpacity={0.45}
                  strokeDasharray={`${2 / zoom} ${3 / zoom}`}
                  strokeWidth={0.9 / zoom}
                />
                {/* Equator */}
                <path
                  d={specialParallels.equator}
                  fill="none"
                  stroke={theme.mapEquatorStroke}
                  strokeOpacity={0.75}
                  strokeWidth={1.35 / zoom}
                />
              </g>
            )}

            {/* Base World Countries */}
            <g>
              {countryPaths.map((c) => {
                const isTwHome = c.id === '158';
                const isHovered = hoveredId === c.key;
                return (
                  <path
                    key={c.key}
                    d={c.d}
                    fill={
                      isTwHome
                        ? theme.taiwanFill
                        : isHovered
                        ? theme.mapLandHoverFill
                        : theme.mapLandFill
                    }
                    fillOpacity={isTwHome ? 0.25 : 1}
                    stroke={isTwHome ? theme.taiwanStroke : theme.mapLandStroke}
                    strokeWidth={(isTwHome ? 1.1 : simpleMode ? 0.85 : 0.6) / zoom}
                    strokeDasharray={isTwHome ? `${3 / zoom} ${2 / zoom}` : undefined}
                    onPointerEnter={() => setHoveredId(c.key)}
                    onPointerLeave={() => setHoveredId(null)}
                  >
                    <title>{COUNTRY_LOOKUP_BY_ID[c.id]?.nameZh ?? c.name}</title>
                  </path>
                );
              })}
            </g>

            {/* Tissot's Indicatrix Distortion Circles */}
            {showTissot && (
              <g pointerEvents="none">
                {tissotPaths.map((t) => (
                  <path
                    key={t.key}
                    d={t.d}
                    fill={theme.tissotFill}
                    stroke={theme.tissotStroke}
                    strokeWidth={0.9 / zoom}
                  />
                ))}
              </g>
            )}

            {/* Historical Territorial Overlay */}
            {activeHistory && historyPath && (
              <g pointerEvents="none">
                <path
                  d={historyPath}
                  fill={activeHistory.fillColor}
                  stroke={activeHistory.strokeColor}
                  strokeWidth={2 / zoom}
                  strokeDasharray={`${6 / zoom} ${3 / zoom}`}
                />
              </g>
            )}

            {/* Great Circle vs Rhumb Line */}
            {flightPaths && (
              <g pointerEvents="none">
                {flightPaths.pStart && flightPaths.pEnd && (
                  <line
                    x1={flightPaths.pStart[0]}
                    y1={flightPaths.pStart[1]}
                    x2={flightPaths.pEnd[0]}
                    y2={flightPaths.pEnd[1]}
                    stroke="#64748B"
                    strokeWidth={1.6 / zoom}
                    strokeDasharray={`${5 / zoom} ${4 / zoom}`}
                  />
                )}
                <path
                  d={flightPaths.greatCircle}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth={2.4 / zoom}
                />
                {flightPaths.pStart && (
                  <circle
                    cx={flightPaths.pStart[0]}
                    cy={flightPaths.pStart[1]}
                    r={4 / zoom}
                    fill="#DC2626"
                    stroke="#FFFFFF"
                    strokeWidth={1.2 / zoom}
                  />
                )}
                {flightPaths.pEnd && (
                  <circle
                    cx={flightPaths.pEnd[0]}
                    cy={flightPaths.pEnd[1]}
                    r={4 / zoom}
                    fill="#DC2626"
                    stroke="#FFFFFF"
                    strokeWidth={1.2 / zoom}
                  />
                )}
              </g>
            )}

            {/* Draggable Second Comparison Country */}
            {showCompareLayer && comparePath && (
              <g
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => handlePointerDown(e, 'compare')}
              >
                <path
                  d={comparePath}
                  fill={theme.compareFill}
                  fillOpacity={0.52}
                  stroke={theme.compareStroke}
                  strokeWidth={1.6 / zoom}
                />
                {compareScreenCentroid && (
                  <text
                    x={compareScreenCentroid[0]}
                    y={compareScreenCentroid[1]}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11 / zoom}
                    fontWeight="700"
                    fill="#FFFFFF"
                    stroke={theme.compareStroke}
                    strokeWidth={2.5 / zoom}
                    paintOrder="stroke"
                    pointerEvents="none"
                  >
                    {compareMeta?.nameZh}
                  </text>
                )}
              </g>
            )}

            {/* Draggable Taiwan Polygon (Primary Focal Anchor) */}
            {taiwanPath && (
              <g
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => handlePointerDown(e, 'taiwan')}
              >
                {/* Invisible generous touch/grab halo so Taiwan is always easy to grab even at small zoom */}
                {taiwanScreenCentroid && (
                  <circle
                    cx={taiwanScreenCentroid[0]}
                    cy={taiwanScreenCentroid[1]}
                    r={22 / zoom}
                    fill="transparent"
                  />
                )}
                <path
                  d={taiwanPath}
                  fill={theme.taiwanFill}
                  fillOpacity={0.88}
                  stroke={theme.taiwanStroke}
                  strokeWidth={1.8 / zoom}
                />
                {taiwanScreenCentroid && (
                  <g pointerEvents="none">
                    <text
                      x={taiwanScreenCentroid[0]}
                      y={taiwanScreenCentroid[1] - 14 / zoom}
                      textAnchor="middle"
                      fontSize={11.5 / zoom}
                      fontWeight="700"
                      fill={theme.id === AgeStyle.High ? '#FFFBEB' : '#1E293B'}
                      stroke={theme.id === AgeStyle.High ? '#450A0A' : '#FFFFFF'}
                      strokeWidth={3 / zoom}
                      paintOrder="stroke"
                    >
                      台灣 × {visualMultiplier.toFixed(1)}
                    </text>
                  </g>
                )}
              </g>
            )}
          </g>
        </svg>

        {/* Simple Mode Minimal Multiplier Overlay + Compact Corner Zoom Controls */}
        {simpleMode && (
          <>
            <div className="pointer-events-none absolute left-3 top-3 text-left">
              <div
                className={`rounded-xl border px-4 py-2.5 shadow-md backdrop-blur-sm ${theme.panelBorder} ${theme.panelBg}/92`}
              >
                <p className={`text-xs font-semibold ${theme.textSecondary}`}>
                  台灣在地圖上看起來
                </p>
                <p className={`font-mono-tabular text-3xl sm:text-4xl font-bold leading-tight ${theme.accentText}`}>
                  × {visualMultiplier.toFixed(1)}
                </p>
                <p className={`mt-0.5 text-xs font-medium ${theme.textPrimary}`}>
                  實際面積：3.6 萬 km²（不變）
                </p>
                {simpleCountrySummary && (
                  <p className={`mt-1 text-xs font-semibold ${theme.textSecondary}`}>
                    {simpleCountrySummary}
                  </p>
                )}
              </div>
            </div>

            <div className="absolute right-3 top-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleFocusTaiwan}
                title="縮放對準台灣目前位置"
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium shadow-sm transition-colors whitespace-nowrap shrink-0 ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>對準台灣</span>
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="放大地圖"
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md border shadow-sm transition-colors ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="縮小地圖"
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md border shadow-sm transition-colors ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                title="重設地圖視角"
                aria-label="重設地圖視角"
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md border shadow-sm transition-colors ${theme.panelBorder} ${theme.panelBg} ${theme.textPrimary} hover:opacity-80`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}

        {/* High School Medieval Scroll Corner Compass Rose */}
        {!simpleMode && theme.id === AgeStyle.High && (
          <CompassRoseWatermark className="pointer-events-none absolute right-3 top-3 h-20 w-20 opacity-80" />
        )}

        {/* Great Circle Legend Overlay when active */}
        {showGreatCircle && (
          <div
            className={`pointer-events-none absolute left-3 top-3 rounded-lg border px-3 py-2 text-xs shadow-sm ${theme.panelBg} ${theme.panelBorder}`}
          >
            <div className="flex items-center gap-2 font-semibold">
              <span className="inline-block h-0.5 w-4 bg-[#DC2626]" />
              <span className={theme.textPrimary}>真實球面大圓航線（台北 ↔ 紐約）</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-slate-500" />
              <span className={theme.textMuted}>麥卡托平面直線（等角航線，實際更遠）</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Canvas Telemetry Strip (Clean Unboxed Inline Metadata) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2 text-xs ${theme.panelBorder} ${theme.mutedSurfaceBg}`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className={`font-semibold ${theme.textPrimary}`}>台灣中心座標：</span>
          <span className={`font-mono-tabular ${theme.accentText}`}>
            {twFormatted.latStr}, {twFormatted.lonStr}
          </span>
          <span aria-hidden="true" className={theme.textMuted}>
            ·
          </span>
          <span className={theme.textMuted}>
            {simpleMode
              ? '直接拖曳橘色「台灣」或點擊任意國家，畫面即依緯度比例放大台灣'
              : cursorFormatted
              ? `游標：${cursorFormatted.latStr}, ${cursorFormatted.lonStr}`
              : '於畫布移動滑鼠讀取經緯度'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className={theme.textMuted}>縮放</span>
          <span className={`font-mono-tabular font-semibold ${theme.textPrimary}`}>
            {zoom.toFixed(1)}×
          </span>
        </div>
      </div>
    </div>
  );
};
