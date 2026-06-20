// =====================================================
// Collision detection — static AABB colliders for buildings,
// mosque, pool, etc. Used by player + vehicles.
// =====================================================

// Each collider is an axis-aligned bounding box (AABB) on the XZ plane.
// {x, z}: center; {w, d}: full width/depth (so half-extents = w/2, d/2)
export const COLLIDERS = [
  // === 4 corner dorm blocks ===
  { x: 30,  z: 30,  w: 18, d: 30 },
  { x: -30, z: 30,  w: 18, d: 30 },
  { x: 30,  z: -30, w: 18, d: 30 },
  { x: -30, z: -30, w: 18, d: 30 },
  // === Cafeteria, library, tower, admin, resto ===
  { x: 95,  z: 30,  w: 24, d: 18 },
  { x: -95, z: -30, w: 28, d: 18 },
  { x: 95,  z: -90, w: 28, d: 28 },
  { x: -95, z: 90,  w: 22, d: 22 },
  { x: 0,   z: -110, w: 36, d: 14 },
  // === Mosque body + minaret ===
  { x: 0,   z: 100, w: 22, d: 18 },
  { x: 11,  z: 100, w: 3.5, d: 3.5 },
  // === Pool / fountain (border keeps you out of the water) ===
  { x: 0, z: 0, w: 27, d: 27 },
];

// Map boundary radius (player+vehicles can't go past)
export const BOUNDS = { walk: 132, drive: 134 };

// Returns the colliding box or null if free.
export function checkCollision(x, z, padding = 0) {
  for (const c of COLLIDERS) {
    if (Math.abs(x - c.x) < c.w / 2 + padding &&
        Math.abs(z - c.z) < c.d / 2 + padding) {
      return c;
    }
  }
  return null;
}

// Try to move from (curX, curZ) to (newX, newZ). Slides along walls.
// `padding` accounts for object size (~0.5 player, ~2.5 car).
// Also clamps to map bounds.
export function tryMove(curX, curZ, newX, newZ, padding = 0.5, boundary = BOUNDS.walk) {
  // Slide on X-axis first
  let resX = curX;
  let resZ = curZ;

  if (!checkCollision(newX, curZ, padding)) {
    resX = newX;
  }
  if (!checkCollision(resX, newZ, padding)) {
    resZ = newZ;
  }

  // Clamp to map bounds
  resX = Math.max(-boundary, Math.min(boundary, resX));
  resZ = Math.max(-boundary, Math.min(boundary, resZ));

  return { x: resX, z: resZ, blocked: (resX !== newX || resZ !== newZ) };
}
