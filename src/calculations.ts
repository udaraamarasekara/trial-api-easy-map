function checkDistance(lat1: number, lon1: number, lat2: number, lon2: number): boolean {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers
  return distance <= 5; // Check if distance is within 5 km
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

function calculatePrice(distance: number): number {
    const baseFare = 2; // Base fare in dollars
    const perKmRate = 1; // Rate per kilometer in dollars
    return baseFare + (perKmRate * distance);
}

export { checkDistance, calculatePrice };