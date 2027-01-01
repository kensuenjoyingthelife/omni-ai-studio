import React, { useEffect, useRef } from 'react';
import {
  Map as MapLibreMap,
  LngLatBounds,
  Marker,
  NavigationControl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Default center: Tangub City, Misamis Occidental
export const DEFAULT_CENTER = [123.7514644, 8.061049];
export const DEFAULT_ZOOM = 13.5;

const MAP_STYLES = {
  satellite: {
    version: 8,
    sources: {
      imagery: {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        attribution: '© Esri, Maxar, Earthstar Geographics',
        maxzoom: 19,
      },
      roads: {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 19,
      },
      labels: {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 19,
      },
    },
    layers: [
      { id: 'imagery-layer', type: 'raster', source: 'imagery' },
      { id: 'roads-layer', type: 'raster', source: 'roads', paint: { 'raster-opacity': 0.85 } },
      { id: 'labels-layer', type: 'raster', source: 'labels' },
    ],
  },
  street: {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenStreetMap',
        maxzoom: 19,
      },
    },
    layers: [{ id: 'osm-layer', type: 'raster', source: 'osm' }],
  },
  terrain: {
    version: 8,
    sources: {
      topo: {
        type: 'raster',
        tiles: ['https://tile.opentopomap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenTopoMap, © OpenStreetMap',
        maxzoom: 17,
      },
    },
    layers: [{ id: 'topo-layer', type: 'raster', source: 'topo' }],
  },
};

export function fitMapToMembers(map, userCoords, members = []) {
  if (!map) return false;
  const points = [];
  if (userCoords && typeof userCoords.lng === 'number' && typeof userCoords.lat === 'number') {
    points.push([userCoords.lng, userCoords.lat]);
  }
  members.forEach((m) => {
    if (typeof m.lng === 'number' && typeof m.lat === 'number') {
      points.push([m.lng, m.lat]);
    }
  });

  if (points.length === 0) {
    map.flyTo({ center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM });
    return false;
  }
  if (points.length === 1) {
    map.flyTo({ center: points[0], zoom: 17 });
    return true;
  }

  const bounds = new LngLatBounds(points[0], points[0]);
  points.forEach((pt) => bounds.extend(pt));
  map.fitBounds(bounds, { padding: 56, maxZoom: 17, duration: 600 });
  return true;
}

export default function LiveMap({
  is3d = false,
  mapStyle = 'satellite',
  places = [],
  members = [],
  userCoords = null,
  routeGeoJson = null,
  routeMode = 'driving',
  pinMode = false,
  onMapClick,
  onSelectMember,
  onReady,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const onMapClickRef = useRef(onMapClick);
  const placeMarkersRef = useRef([]);
  const memberMarkersRef = useRef([]);
  const userMarkerRef = useRef(null);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: MAP_STYLES[mapStyle] || MAP_STYLES.satellite,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 3,
      maxZoom: 19,
      pitch: is3d ? 50 : 0,
      bearing: is3d ? -12 : 0,
      attributionControl: { compact: true },
    });

    map.on('click', (e) => {
      if (onMapClickRef.current) {
        onMapClickRef.current({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      }
    });

    map.addControl(
      new NavigationControl({ showCompass: true, showZoom: false }),
      'bottom-right'
    );

    map.on('load', () => {
      if (onReady) onReady(map);
    });

    mapRef.current = map;

    return () => {
      placeMarkersRef.current.forEach((m) => m.remove());
      placeMarkersRef.current = [];
      memberMarkersRef.current.forEach((m) => m.remove());
      memberMarkersRef.current = [];
      if (userMarkerRef.current) userMarkerRef.current.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const styleDef = MAP_STYLES[mapStyle] || MAP_STYLES.satellite;
    map.setStyle(styleDef);
  }, [mapStyle]);

  // Draw highlighted road route line when a user pin is clicked
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const applyRoute = () => {
      if (map.getLayer('naara-route-line')) map.removeLayer('naara-route-line');
      if (map.getLayer('naara-route-casing')) map.removeLayer('naara-route-casing');
      if (map.getSource('naara-route')) map.removeSource('naara-route');

      if (!routeGeoJson) return;

      map.addSource('naara-route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: routeGeoJson,
        },
      });
      map.addLayer({
        id: 'naara-route-casing',
        type: 'line',
        source: 'naara-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#FFFFFF', 'line-width': 9 },
      });
      map.addLayer({
        id: 'naara-route-line',
        type: 'line',
        source: 'naara-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint:
          routeMode === 'walking'
            ? { 'line-color': '#FD5E01', 'line-width': 5, 'line-dasharray': [0.5, 2] }
            : { 'line-color': '#FD5E01', 'line-width': 5 },
      });
    };

    if (map.isStyleLoaded()) {
      applyRoute();
    } else {
      map.once('style.load', applyRoute);
    }
  }, [routeGeoJson, routeMode, mapStyle]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      pitch: is3d ? 50 : 0,
      bearing: is3d ? -12 : 0,
      duration: 500,
    });
  }, [is3d]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!userCoords) {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      return;
    }

    const lngLat = [userCoords.lng, userCoords.lat];
    if (!userMarkerRef.current) {
      const el = document.createElement('div');
      el.title = 'You';
      el.style.width = '20px';
      el.style.height = '20px';
      el.style.borderRadius = '50%';
      el.style.background = '#FD5E01';
      el.style.border = '3px solid #FFFFFF';
      el.style.boxShadow = '0 2px 10px rgba(0,0,0,0.28)';
      userMarkerRef.current = new Marker({ element: el })
        .setLngLat(lngLat)
        .addTo(map);
    } else {
      userMarkerRef.current.setLngLat(lngLat);
    }
  }, [userCoords]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    memberMarkersRef.current.forEach((m) => m.remove());
    memberMarkersRef.current = [];

    members.forEach((member) => {
      if (typeof member.lng !== 'number' || typeof member.lat !== 'number') return;
      const el = document.createElement('button');
      el.type = 'button';
      el.title = member.nickname || member.name || 'Member';
      el.setAttribute('aria-label', member.nickname || member.name || 'Member');
      el.style.width = '34px';
      el.style.height = '34px';
      el.style.borderRadius = '50%';
      el.style.background = '#C2410C';
      el.style.color = '#FFFFFF';
      el.style.border = '2.5px solid #FFFFFF';
      el.style.boxShadow = '0 3px 10px rgba(0,0,0,0.24)';
      el.style.fontSize = '11px';
      el.style.fontWeight = '700';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';
      el.style.cursor = 'pointer';
      el.textContent = (member.nickname || member.name || 'M')
        .slice(0, 2)
        .toUpperCase();

      if (onSelectMember) {
        el.addEventListener('click', () => onSelectMember(member));
      }

      const marker = new Marker({ element: el })
        .setLngLat([member.lng, member.lat])
        .addTo(map);
      memberMarkersRef.current.push(marker);
    });
  }, [members, onSelectMember]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    placeMarkersRef.current.forEach((m) => m.remove());
    placeMarkersRef.current = [];

    places.forEach((place) => {
      if (typeof place.lng !== 'number' || typeof place.lat !== 'number') return;
      const el = document.createElement('div');
      el.style.background = '#FFFFFF';
      el.style.border = '1.5px solid #C2410C';
      el.style.color = '#1F1F1F';
      el.style.borderRadius = '999px';
      el.style.padding = '3px 8px';
      el.style.fontSize = '11px';
      el.style.fontWeight = '700';
      el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.14)';
      el.style.whiteSpace = 'nowrap';
      el.textContent = place.name;

      const marker = new Marker({ element: el })
        .setLngLat([place.lng, place.lat])
        .addTo(map);
      placeMarkersRef.current.push(marker);
    });
  }, [places]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: 380,
        borderRadius: 22,
        overflow: 'hidden',
        border: '1px solid var(--border)',
        cursor: pinMode ? 'crosshair' : 'grab',
      }}
      aria-label="Tangub City live map with Satellite, Street, and Terrain layers"
    />
  );
}
