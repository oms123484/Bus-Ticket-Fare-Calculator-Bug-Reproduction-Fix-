const STOPS = [
  { name: "Mumbai", distanceToNext: 4 },
  { name: "Pune", distanceToNext: 6 },
  { name: "Nashik", distanceToNext: 3 },
  { name: "Shirdi", distanceToNext: 2 },
  { name: "Aurangabad", distanceToNext: 5 },
  { name: "Nagpur", distanceToNext: 8 }
];

/**
 * Returns the list of stop names along the path from source index to destination index.
 */
function getRoutePath(srcIndex, destIndex) {
  const path = [];
  let curr = srcIndex;
  path.push(STOPS[curr].name);
  while (curr !== destIndex) {
    curr = (curr + 1) % STOPS.length;
    path.push(STOPS[curr].name);
  }
  return path;
}

/**
 * BUGGY IMPLEMENTATION
 * - Lacks case normalization (throws error or fails on lowercase/mismatched casing).
 * - Fails to handle same-source-and-destination as an error (either returns 0 or succeeds incorrectly).
 * - Uses simple segment summation between indices in index order, ignoring unidirectional circular wrap-around.
 * - Uses incorrect fare formula (e.g. flat ₹3 per km without base fare structure).
 */
function buggyCalculateFare(source, destination) {
  if (!source || !destination) {
    throw new Error("INVALID INPUT");
  }

  // BUG 1: Case sensitive lookup (no normalization)
  const srcIndex = STOPS.findIndex(s => s.name === source);
  const destIndex = STOPS.findIndex(s => s.name === destination);

  if (srcIndex === -1 || destIndex === -1) {
    throw new Error("INVALID INPUT");
  }

  // BUG 2: Returns 0 for same stops instead of throwing an error
  if (srcIndex === destIndex) {
    return {
      fare: 0,
      distance: 0,
      route: [STOPS[srcIndex].name]
    };
  }

  let totalDistance = 0;
  // BUG 3: Simple traversal between indices.
  // If destination is before source, it incorrectly traverses in reverse order (destIndex to srcIndex)
  // rather than wrapping around (srcIndex -> end -> start -> destIndex).
  if (srcIndex < destIndex) {
    for (let i = srcIndex; i < destIndex; i++) {
      totalDistance += STOPS[i].distanceToNext;
    }
  } else {
    for (let i = destIndex; i < srcIndex; i++) {
      totalDistance += STOPS[i].distanceToNext;
    }
  }

  // BUG 4: Missing base fare logic (calculates simple flat rate of ₹3/km)
  const fare = totalDistance * 3;

  return {
    fare,
    distance: totalDistance,
    route: srcIndex < destIndex 
      ? getRoutePath(srcIndex, destIndex)
      : getRoutePath(destIndex, srcIndex).reverse() // Buggy path visual
  };
}

/**
 * FIXED IMPLEMENTATION
 * - Normalizes inputs (trimmed and case-insensitive).
 * - Throws 'INVALID INPUT' if stops are identical or do not exist.
 * - Traverses route in forward circular direction, wrapping around from index length to 0.
 * - Computes fare with base rate (₹10 for first 3km, then ₹3/km).
 */
function fixedCalculateFare(source, destination) {
  if (!source || !destination) {
    throw new Error("INVALID INPUT");
  }

  // Correct: Trim and case-insensitive matching
  const normSource = source.trim().toLowerCase();
  const normDest = destination.trim().toLowerCase();

  const srcIndex = STOPS.findIndex(s => s.name.toLowerCase() === normSource);
  const destIndex = STOPS.findIndex(s => s.name.toLowerCase() === normDest);

  if (srcIndex === -1 || destIndex === -1) {
    throw new Error("INVALID INPUT");
  }

  // Correct: Identical stops is an invalid input
  if (srcIndex === destIndex) {
    throw new Error("INVALID INPUT");
  }

  // Correct: Circular forward traversal
  let totalDistance = 0;
  let currentIndex = srcIndex;
  
  while (currentIndex !== destIndex) {
    totalDistance += STOPS[currentIndex].distanceToNext;
    currentIndex = (currentIndex + 1) % STOPS.length;
  }

  // Correct: Base fare ₹10 (covers first 3 km), then ₹3/km thereafter
  let fare = 10;
  if (totalDistance > 3) {
    fare += (totalDistance - 3) * 3;
  }

  return {
    fare,
    distance: totalDistance,
    route: getRoutePath(srcIndex, destIndex)
  };
}

module.exports = {
  STOPS,
  buggyCalculateFare,
  fixedCalculateFare
};
