import React, { useEffect, useRef } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Default center: Misamis Occidental (owner reference coordinate)
export const DEFAULT_CENTER = [123.7514644, 8.061049];
export const DEFAULT_ZOOM = 16.5;

export default function LiveMap({
  is3d = false,
  places = [],
  userCoords = null,
  onReady,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const placeMarkersRef = useRef([]);
  const userMarkerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      pitch: is3d ? 58 : 0,
      bearing: is3d ? -18 : 0,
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
        height: '100%',
        minHeight: 360,
        borderRadius: 22,
        overflow: 'hidden',
        border: '1px solid var(--border)',
      }}
      aria-label="Misamis Occidental live map powered by OpenFreeMap"
    />
  );
}
