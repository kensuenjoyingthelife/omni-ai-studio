// Default center: Tangub City, Misamis Occidental
export const DEFAULT_CENTER = [123.7514644, 8.061049];
export const DEFAULT_ZOOM = 13.5;

export function fitMapToMembers(map, userCoords, members = []) {
  if (!map) return false;
  const points = [];
  if (
    userCoords &&
    typeof userCoords.lng === 'number' &&
    typeof userCoords.lat === 'number'
  ) {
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

  let minLng = points[0][0];
  let maxLng = points[0][0];
  let minLat = points[0][1];
  let maxLat = points[0][1];

  points.forEach(([lng, lat]) => {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  });

  map.fitBounds(
    [
      [minLng, minLat],
      [maxLng, maxLat],
    ],
    { padding: 56, maxZoom: 17, duration: 600 }
  );
  return true;
}
