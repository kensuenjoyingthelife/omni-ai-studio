import React, { useEffect, useRef } from 'react';
import {
  Map as MapLibreMap,
  LngLatBounds,
  Marker,
  NavigationControl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Default center: Misamis Occidental (owner reference coordinate)
export const DEFAULT_CENTER = [123.7514644, 8.061049];
export const DEFAULT_ZOOM = 13.5;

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
  places = [],
  members = [],
  userCoords = null,
  onSelectMember,
  onReady,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const placeMarkersRef = useRef([]);
  const memberMarkersRef = useRef([]);
  const userMarkerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
            maxzoom: 19,
          },
        },
        layers: [
          {
            id: 'osm-layer',
            type: 'raster',
            source: 'osm',
          },
        ],
      },
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 3,
      maxZoom: 19,
      pitch: is3d ? 50 : 0,
      bearing: is3d ? -12 : 0,
      attributionControl: true,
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
    map.easeTo({
      pitch: is3d ? 58 : 0,
      bearing: is3d ? -18 : 0,
      duration: 500,
    });
  }, [is3d]);

  // Render user GPS marker when available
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

  // Render compact, clutter-free circular avatar pins for all circle members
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

  // Render custom saved places (Purok, Barangay, Home, Work, School)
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
      }}
      aria-label="Misamis Occidental live map powered by OpenFreeMap"
    />
  );
}
