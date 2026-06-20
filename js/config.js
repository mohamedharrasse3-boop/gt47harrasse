// =====================================================
// GT47HARRASSE0 - Game Configuration
// =====================================================

export const BRAND = 'HARRASSE';
export const GAME_TITLE = 'GT47HARRASSE0';

export const COLORS = {
  moroccoRed: 0xC1272D,
  moroccoGreen: 0x006233,
  gold: 0xFFD700,
  sand: 0xD9B380,
  asphalt: 0x2a2a2e,
  road: 0x3a3a40,
  building: 0xc8b89a,
  grass: 0x4a6b3a,
  water: 0x1a4a6e,
  sky: 0x87CEEB,
};

// Vehicles common in Morocco — Dacia, Mercedes 207 vans, Petit Taxis, Peugeot
export const VEHICLES = {
  dacia: {
    name: 'DACIA LOGAN',
    bodyColor: 0xe8e8e8,
    width: 1.7,
    length: 4.3,
    height: 1.5,
    maxSpeed: 130,
    accel: 12,
  },
  mercedes207: {
    name: 'MERCEDES 207',
    bodyColor: 0xf4f4f0,
    width: 2.0,
    length: 5.5,
    height: 2.4,
    maxSpeed: 90,
    accel: 7,
  },
  taxi: {
    name: 'PETIT TAXI',
    bodyColor: 0xC1272D,
    width: 1.7,
    length: 4.0,
    height: 1.5,
    maxSpeed: 110,
    accel: 10,
  },
  peugeot: {
    name: 'PEUGEOT 205',
    bodyColor: 0x2a4a7a,
    width: 1.6,
    length: 3.7,
    height: 1.4,
    maxSpeed: 120,
    accel: 11,
  },
  renault: {
    name: 'RENAULT EXPRESS',
    bodyColor: 0xddddd8,
    width: 1.7,
    length: 4.0,
    height: 1.8,
    maxSpeed: 100,
    accel: 9,
  },
};

export const MAP = {
  size: 600,
  walkableRadius: 130,
  driveableRadius: 135,
};
