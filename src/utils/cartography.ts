import {
  geoEquirectangular,
  geoMercator,
  geoOrthographic,
  geoRotation,
  geoCircle,
  type GeoProjection,
} from 'd3-geo';
import {
  geoCylindricalEqualArea,
  geoMollweide,
  geoRobinson,
} from 'd3-geo-projection';
import type { Feature, Geometry, Position } from 'geojson';
import { ProjectionId } from '../types';

export const TAIWAN_CENTER: [number, number] = [120.96, 23.7];
export const TAIWAN_AREA_KM2 = 36197;

export interface ProjectionMeta {
  id: ProjectionId;
  nameZh: string;
  nameEn: string;
  category: '等角投影 (Conformal)' | '等積投影 (Equal-Area)' | '妥協投影 (Compromise)' | '真實球面 (3D Globe)';
  preservesArea: boolean;
  preservesAngles: boolean;
  year: string;
  inventor: string;
  shortNote: string;
}

export const PROJECTION_LIST: ProjectionMeta[] = [
  {
    id: ProjectionId.Mercator,
    nameZh: '麥卡托投影',
    nameEn: 'Mercator',
    category: '等角投影 (Conformal)',
    preservesArea: false,
    preservesAngles: true,
    year: '1569',
    inventor: 'Gerardus Mercator',
    shortNote: '航海羅盤方位角精準，但高緯度面積依 sec²(φ) 劇烈膨脹。',
  },
  {
    id: ProjectionId.Mollweide,
    nameZh: '莫爾威德投影',
    nameEn: 'Mollweide',
    category: '等積投影 (Equal-Area)',
    preservesArea: true,
    preservesAngles: false,
    year: '1805',
    inventor: 'Karl Brandan Mollweide',
    shortNote: '全球面積 100% 真實比例，消除高緯度膨脹錯覺，邊緣略呈傾斜。',
  },
  {
    id: ProjectionId.GallPeters,
    nameZh: '高爾-彼得斯投影',
    nameEn: 'Gall-Peters',
    category: '等積投影 (Equal-Area)',
    preservesArea: true,
    preservesAngles: false,
    year: '1855 / 1973',
    inventor: 'James Gall & Arno Peters',
    shortNote: '經緯線維持正交並保持面積 100% 真實，但赤道會南北拉長、高緯度東西壓扁。',
  },
  {
    id: ProjectionId.Robinson,
    nameZh: '羅賓森投影',
    nameEn: 'Robinson',
    category: '妥協投影 (Compromise)',
    preservesArea: false,
    preservesAngles: false,
    year: '1963',
    inventor: 'Arthur H. Robinson',
    shortNote: '國家地理學會曾長期採用，在面積與形狀失真間取得視覺平衡。',
  },
  {
    id: ProjectionId.Equirectangular,
    nameZh: '等距圓柱投影',
    nameEn: 'Equirectangular',
    category: '妥協投影 (Compromise)',
    preservesArea: false,
    preservesAngles: false,
    year: '約 100 CE',
    inventor: 'Marinus of Tyre',
    shortNote: '經緯網格等寬等高，常用於數據底圖；高緯度東西向仍會拉寬。',
  },
  {
    id: ProjectionId.Orthographic,
    nameZh: '3D 真實地球儀',
    nameEn: 'Orthographic Globe',
    category: '真實球面 (3D Globe)',
    preservesArea: true,
    preservesAngles: true,
    year: '古代天文',
    inventor: 'Hipparchus',
    shortNote: '模擬太空俯瞰地球球體，拖曳旋轉即可從真實曲率直接比較各國大小。',
  },
];

export function createProjection(
  id: ProjectionId,
  width: number,
  height: number,
  globeRotate: [number, number, number] = [-121, -24, 0]
): GeoProjection {
  const cx = width / 2;
  const cy = height / 2;

  switch (id) {
    case ProjectionId.Mercator: {
      const scale = Math.min(width / (2 * Math.PI), height / 4.2);
      return geoMercator()
        .scale(scale)
        .center([0, 12])
        .translate([cx, cy + height * 0.04]);
    }
    case ProjectionId.Mollweide: {
      const scale = Math.min(width / 5.4, height / 2.85);
      return geoMollweide().scale(scale).translate([cx, cy]);
    }
    case ProjectionId.GallPeters: {
      const scale = Math.min(width / 5.3, height / 3.4);
      return geoCylindricalEqualArea().parallel(45).scale(scale).translate([cx, cy]);
    }
    case ProjectionId.Robinson: {
      const scale = Math.min(width / 5.5, height / 3.0);
      return geoRobinson().scale(scale).translate([cx, cy]);
    }
    case ProjectionId.Equirectangular: {
      const scale = Math.min(width / (2 * Math.PI), height / Math.PI) * 0.94;
      return geoEquirectangular().scale(scale).translate([cx, cy]);
    }
    case ProjectionId.Orthographic: {
      const radius = Math.min(width, height) * 0.44;
      return geoOrthographic()
        .scale(radius)
        .translate([cx, cy])
        .rotate(globeRotate)
        .clipAngle(90);
    }
  }
}

/**
 * Rotates any GeoJSON Polygon/MultiPolygon from its original geographic center
 * (srcLon, srcLat) to a target location (dstLon, dstLat) on the sphere, with optional
 * in-plane bearing rotation (bearingDeg), preserving 100% true spherical surface area.
 */
export function rotateGeoJsonFeature(
  feature: Feature<Geometry>,
  srcLon: number,
  srcLat: number,
  dstLon: number,
  dstLat: number,
  bearingDeg = 0
): Feature<Geometry> {
  const rToOrigin = geoRotation([-srcLon, -srcLat]);
  const rSpin = geoRotation([0, 0, bearingDeg]);
  const rFromOrigin = geoRotation([-dstLon, -dstLat]);

  const transformPoint = (pt: Position): Position => {
    const p1 = rToOrigin([pt[0], pt[1]]);
    const p2 = bearingDeg !== 0 ? rSpin(p1) : p1;
    const p3 = rFromOrigin.invert(p2);
    return p3;
  };

  const transformRing = (ring: Position[]): Position[] => ring.map(transformPoint);

  const geom = feature.geometry;
  if (geom.type === 'Polygon') {
    return {
      ...feature,
      geometry: {
        type: 'Polygon',
        coordinates: geom.coordinates.map(transformRing),
      },
    };
  }
  if (geom.type === 'MultiPolygon') {
    return {
      ...feature,
      geometry: {
        type: 'MultiPolygon',
        coordinates: geom.coordinates.map((poly) => poly.map(transformRing)),
      },
    };
  }
  return feature;
}

export interface DistortionMetrics {
  /** Linear scale factor k = sec(lat) in Mercator */
  mercatorLinearFactor: number;
  /** True area inflation vs Equator in Mercator = sec^2(lat) */
  mercatorAreaVsEquator: number;
  /** Apparent multiplier vs Taiwan at its home latitude (23.70°N) */
  relativeToHomeMultiplier: number;
  /** Actual local projection area multiplier vs Equator computed via Jacobian */
  projectionAreaRatioVsEquator: number;
  /** Projected apparent area relative to Taiwan's home view in the active projection */
  activeVisualMultiplier: number;
  /** Apparent area equivalent in km² on screen */
  apparentAreaKm2: number;
  /** Distortion percentage vs true size (0% means exact equal-area) */
  distortionPercent: number;
}

function clampLat(lat: number): number {
  return Math.max(-83, Math.min(83, lat));
}

function triangleArea2D(
  a: [number, number] | null,
  b: [number, number] | null,
  c: [number, number] | null
): number {
  if (!a || !b || !c) return 0;
  return Math.abs((a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])) / 2);
}

/**
 * Numerically measures the local differential area scale dA_proj / dA_sphere
 * at (lon, lat) for ANY D3 projection, normalized by the Equator (0, 0).
 */
export function measureLocalProjectionAreaFactor(
  projection: GeoProjection,
  lon: number,
  lat: number,
  refLon = 0,
  refLat = 0
): number {
  const eps = 0.25;
  const safeLat = clampLat(lat);
  const cosLat = Math.max(0.05, Math.cos((safeLat * Math.PI) / 180));
  const cosRef = Math.max(0.05, Math.cos((refLat * Math.PI) / 180));

  // For Orthographic globe, rotation keeps local surface scale identical when centered
  const p0 = projection([lon, safeLat]);
  const p1 = projection([lon + eps, safeLat]);
  const p2 = projection([lon, safeLat + (safeLat > 80 ? -eps : eps)]);
  const areaHere = triangleArea2D(p0, p1, p2) / cosLat;

  const r0 = projection([refLon, refLat]);
  const r1 = projection([refLon + eps, refLat]);
  const r2 = projection([refLon, refLat + eps]);
  const areaRef = triangleArea2D(r0, r1, r2) / cosRef;

  if (!areaRef || !areaHere) return 1;
  return areaHere / areaRef;
}

export function computeDistortionMetrics(
  projectionId: ProjectionId,
  lat: number,
  lon: number,
  projection: GeoProjection
): DistortionMetrics {
  const safeLat = clampLat(lat);
  const rad = (safeLat * Math.PI) / 180;
  const homeRad = (TAIWAN_CENTER[1] * Math.PI) / 180;

  const cosLat = Math.cos(rad);
  const cosHome = Math.cos(homeRad);

  const mercatorLinearFactor = 1 / cosLat;
  const mercatorAreaVsEquator = 1 / (cosLat * cosLat);
  const homeMercatorArea = 1 / (cosHome * cosHome);
  const relativeToHomeMultiplier = mercatorAreaVsEquator / homeMercatorArea;

  let projectionAreaRatioVsEquator = 1;
  let activeVisualMultiplier = 1;

  if (projectionId === ProjectionId.Mercator) {
    projectionAreaRatioVsEquator = mercatorAreaVsEquator;
    activeVisualMultiplier = relativeToHomeMultiplier;
  } else if (
    projectionId === ProjectionId.Mollweide ||
    projectionId === ProjectionId.GallPeters
  ) {
    // True equal-area projections preserve dA everywhere (ratio = 1.00)
    projectionAreaRatioVsEquator = 1;
    activeVisualMultiplier = 1;
  } else if (projectionId === ProjectionId.Orthographic) {
    // On a 3D sphere, true surface area is invariant everywhere
    projectionAreaRatioVsEquator = 1;
    activeVisualMultiplier = 1;
  } else if (projectionId === ProjectionId.Equirectangular) {
    // Plate Carree stretches E-W by sec(lat) while keeping N-S constant
    projectionAreaRatioVsEquator = 1 / cosLat;
    activeVisualMultiplier = cosHome / cosLat;
  } else {
    // Robinson: compute true differential Jacobian ratio
    const ratioEq = measureLocalProjectionAreaFactor(projection, 0, safeLat, 0, 0);
    const ratioHome = measureLocalProjectionAreaFactor(
      projection,
      0,
      TAIWAN_CENTER[1],
      0,
      0
    );
    projectionAreaRatioVsEquator = ratioEq;
    activeVisualMultiplier = ratioHome > 0 ? ratioEq / ratioHome : 1;
  }

  const apparentAreaKm2 = TAIWAN_AREA_KM2 * activeVisualMultiplier;
  const distortionPercent = (projectionAreaRatioVsEquator - 1) * 100;

  return {
    mercatorLinearFactor,
    mercatorAreaVsEquator,
    relativeToHomeMultiplier,
    projectionAreaRatioVsEquator,
    activeVisualMultiplier,
    apparentAreaKm2,
    distortionPercent,
  };
}

export function formatLatLon(lat: number, lon: number): { latStr: string; lonStr: string } {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return {
    latStr: `${Math.abs(lat).toFixed(2)}° ${latDir}`,
    lonStr: `${Math.abs(lon).toFixed(2)}° ${lonDir}`,
  };
}

/**
 * Generates Tissot's Indicatrix circles (5.5° radius true spherical circles)
 * across global latitudes so learners can see area vs angular distortion.
 */
export function buildTissotCircles(): Feature<Geometry>[] {
  const lats = [-60, -30, 0, 30, 60, 75];
  const lons = [-150, -90, -30, 30, 90, 150];
  const circles: Feature<Geometry>[] = [];
  const gen = geoCircle().radius(4.8).precision(2);

  for (const lat of lats) {
    for (const lon of lons) {
      circles.push({
        type: 'Feature',
        properties: { lat, lon },
        geometry: gen.center([lon, lat])(),
      });
    }
  }
  return circles;
}

export function getLatitudeZoneLabel(lat: number): string {
  const abs = Math.abs(lat);
  if (abs < 23.5) return '低緯度熱帶區 (0°–23.5°)';
  if (abs < 66.5) return '中緯度溫帶區 (23.5°–66.5°)';
  return '高緯度極圈區 (66.5°–90°)';
}
