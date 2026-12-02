import type { Feature, Geometry } from 'geojson';

export enum AgeStyle {
  Elementary = 'elementary',
  Junior = 'junior',
  High = 'high',
}

export enum ProjectionId {
  Mercator = 'mercator',
  Mollweide = 'mollweide',
  GallPeters = 'gallPeters',
  Robinson = 'robinson',
  Equirectangular = 'equirectangular',
  Orthographic = 'orthographic',
}

export enum WorkspaceMode {
  Simple = 'simple',
  Explore = 'explore',
  Compare = 'compare',
  History = 'history',
  Misconceptions = 'misconceptions',
}

export interface LatLon {
  lon: number;
  lat: number;
}

export interface CountryInfo {
  id: string;
  nameZh: string;
  nameEn: string;
  areaKm2: number;
  center: [number, number]; // [lon, lat]
  region: string;
  facts: Record<AgeStyle, string>;
}

export interface HistoricalTerritory {
  id: string;
  eraLabel: string;
  nameZh: string;
  nameEn: string;
  yearRange: string;
  officialAreaKm2: number;
  center: [number, number];
  zoomScale?: number;
  strokeColor: string;
  fillColor: string;
  summary: Record<AgeStyle, string>;
  cartographicNote: string;
  geojson: Feature<Geometry>;
}

export interface MisconceptionPreset {
  id: string;
  titleZh: string;
  mythStatement: string;
  truthHeadline: string;
  targetProjection: ProjectionId;
  taiwanPos: LatLon;
  compareCountryId?: string;
  comparePos?: LatLon;
  showGreatCircle?: boolean;
  showTissot?: boolean;
  explanation: Record<AgeStyle, string>;
  statLabel: string;
  statValue: string;
}

export interface QuizQuestion {
  id: string;
  ageStyle: AgeStyle;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
