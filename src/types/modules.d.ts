declare module 'd3-geo-projection' {
  import { GeoProjection } from 'd3-geo';

  export function geoMollweide(): GeoProjection;
  export function geoRobinson(): GeoProjection;
  export function geoCylindricalEqualArea(): GeoProjection & {
    parallel(angle?: number): GeoProjection;
  };
  export function geoWinkel3(): GeoProjection;
  export function geoSinusoidal(): GeoProjection;
}

declare module 'world-atlas/countries-50m.json' {
  const topology: {
    type: 'Topology';
    objects: {
      countries: {
        type: 'GeometryCollection';
        geometries: Array<{
          type: string;
          id?: string;
          properties: {
            name: string;
          };
          arcs: unknown;
        }>;
      };
      land?: unknown;
    };
    arcs: number[][][];
    transform?: {
      scale: [number, number];
      translate: [number, number];
    };
  };
  export default topology;
}
