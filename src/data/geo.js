export const BUYER_LOCATIONS = {
  Bengaluru: { label: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  Peenya: { label: 'Peenya Industrial Area', lat: 13.0285, lng: 77.5197 },
  'Electronic City': { label: 'Electronic City', lat: 12.8452, lng: 77.6602 },
  Whitefield: { label: 'Whitefield', lat: 12.9698, lng: 77.7499 },
  Yeshwanthpur: { label: 'Yeshwanthpur', lat: 13.0282, lng: 77.5434 },
  Bommasandra: { label: 'Bommasandra', lat: 12.8127, lng: 77.6898 },
};

// Illustrative Bengaluru urban edge used by the prototype's city coverage mode.
// Coordinates are ordered as [latitude, longitude].
export const BENGALURU_CITY_BOUNDARY = [
  [13.135, 77.499], [13.151, 77.574], [13.139, 77.641], [13.113, 77.705],
  [13.074, 77.748], [13.015, 77.764], [12.956, 77.764], [12.906, 77.745],
  [12.855, 77.716], [12.807, 77.687], [12.765, 77.654], [12.774, 77.607],
  [12.805, 77.565], [12.838, 77.521], [12.892, 77.488], [12.955, 77.484],
  [13.022, 77.481], [13.083, 77.478],
];

export function distanceKm(from, to) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const earthKm = 6371;
  const dLat = radians(to.lat - from.lat);
  const dLng = radians(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return earthKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isInsideBengaluru(point) {
  const [latitude, longitude] = [point.lat, point.lng];
  let inside = false;
  for (let index = 0, previous = BENGALURU_CITY_BOUNDARY.length - 1; index < BENGALURU_CITY_BOUNDARY.length; previous = index++) {
    const [latA, lngA] = BENGALURU_CITY_BOUNDARY[index];
    const [latB, lngB] = BENGALURU_CITY_BOUNDARY[previous];
    const crosses = (latA > latitude) !== (latB > latitude)
      && longitude < ((lngB - lngA) * (latitude - latA)) / (latB - latA) + lngA;
    if (crosses) inside = !inside;
  }
  return inside;
}

export function addSupplierDistances(rows, buyerLocation) {
  return rows.map((supplier) => ({ ...supplier, distanceKm: distanceKm(buyerLocation, supplier) }));
}
