import React, { useEffect, useRef } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from './mapUtils';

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

  const animateMarkerTo = (marker, targetLngLat, duration = 650) => {
    const start = marker.getLngLat();
    const startLng = start.lng;
    const startLat = start.lat;
    const [endLng, endLat] = targetLngLat;
    if (
      Math.abs(startLng - endLng) < 0.000001 &&
      Math.abs(startLat - endLat) < 0.000001
    ) {
      return;
    }
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      marker.setLngLat([
        startLng + (endLng - startLng) * eased,
        startLat + (endLat - startLat) * eased,
      ]);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const createNeonPinElement = ({ label, isYou = false, title = '' }) => {
    const wrap = document.createElement(isYou ? 'div' : 'button');
    if (!isYou) wrap.type = 'button';
    wrap.title = title;
    wrap.setAttribute('aria-label', title);
    wrap.style.display = 'flex';
    wrap.style.flexDirection = 'column';
    wrap.style.alignItems = 'center';
    wrap.style.background = 'none';
    wrap.style.border = 'none';
    wrap.style.padding = '0';
    wrap.style.cursor = isYou ? 'default' : 'pointer';

    const head = document.createElement('div');
    if (isYou) {
      head.style.padding = '4px 10px';
      head.style.borderRadius = '999px';
      head.style.background = '#FFFFFF';
      head.style.color = '#C2410C';
      head.style.border = '2px solid #FF6B00';
      head.style.boxShadow =
        '0 0 12px rgba(255, 107, 0, 0.72), 0 3px 10px rgba(0, 0, 0, 0.25)';
      head.style.fontSize = '11px';
      head.style.fontWeight = '800';
      head.style.letterSpacing = '0.04em';
    } else {
      head.style.width = '34px';
      head.style.height = '34px';
      head.style.borderRadius = '50%';
      head.style.background = '#FF6B00';
      head.style.color = '#FFFFFF';
      head.style.border = '2.5px solid #FFFFFF';
      head.style.boxShadow =
        '0 0 14px rgba(255, 107, 0, 0.78), 0 4px 12px rgba(0, 0, 0, 0.28)';
      head.style.fontSize = '11px';
      head.style.fontWeight = '800';
      head.style.display = 'flex';
      head.style.alignItems = 'center';
      head.style.justifyContent = 'center';
    }
    head.textContent = label;

    const stem = document.createElement('div');
    stem.style.width = '2.5px';
    stem.style.height = isYou ? '20px' : '26px';
    stem.style.background =
      'linear-gradient(180deg, #FF6B00 0%, rgba(255, 107, 0, 0.28) 100%)';
    stem.style.boxShadow = '0 0 8px rgba(255, 107, 0, 0.8)';

    const dot = document.createElement('div');
    dot.style.width = '10px';
    dot.style.height = '10px';
    dot.style.borderRadius = '50%';
    dot.style.background = '#FF6B00';
    dot.style.border = '2px solid #FFFFFF';
    dot.style.boxShadow = '0 0 12px rgba(255, 107, 0, 0.95)';

    wrap.appendChild(head);
    wrap.appendChild(stem);
    wrap.appendChild(dot);
    return wrap;
  };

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
      const el = createNeonPinElement({
        label: 'YOU',
        isYou: true,
        title: 'Your live location',
      });
      userMarkerRef.current = new Marker({ element: el, anchor: 'bottom' })
        .setLngLat(lngLat)
        .addTo(map);
    } else {
      animateMarkerTo(userMarkerRef.current, lngLat);
    }
  }, [userCoords]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    memberMarkersRef.current.forEach((m) => m.remove());
    memberMarkersRef.current = [];

    members.forEach((member) => {
      if (typeof member.lng !== 'number' || typeof member.lat !== 'number') return;
      const name = member.nickname || member.name || 'Member';
      const el = createNeonPinElement({
        label: name.slice(0, 2).toUpperCase(),
        isYou: false,
        title: name,
      });

      if (onSelectMember) {
        el.addEventListener('click', () => onSelectMember(member));
      }

      const marker = new Marker({ element: el, anchor: 'bottom' })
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
